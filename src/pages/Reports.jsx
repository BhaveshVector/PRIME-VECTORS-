import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  CheckCircle2,
  Download,
  FileBarChart2,
  Loader2,
  Printer,
  RefreshCw,
} from 'lucide-react';
import { useSolar } from '../context/SolarContext';
import { generateReport } from '../services/api';
import SolarChart from '../components/SolarChart';
import {
  formatCoords,
  formatCurrency,
  formatEnergy,
  formatNumber,
  formatPercent,
} from '../utils/formatters';

export function Reports() {
  const { activeBuilding, panelLayout, roiResult, notify } = useSolar();
  const [generating, setGenerating] = useState(false);
  const [reportMeta, setReportMeta] = useState({
    reportId: `SOL-${activeBuilding.id.slice(-4).toUpperCase()}-2026`,
    generatedAt: new Date().toLocaleString(),
  });

  const handleGenerateReport = async () => {
    setGenerating(true);
    try {
      const res = await generateReport(activeBuilding.id, roiResult);
      setReportMeta({
        reportId: res.reportId,
        generatedAt: new Date(res.generatedAt).toLocaleString(),
      });
      notify(
        'Report Snapshot Updated',
        `Compiled assessment ${res.reportId} for ${activeBuilding.name}.`,
        'success'
      );
    } catch (err) {
      notify('Report Error', err?.message || 'Could not generate report.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    let y = 48;

    // Header Banner
    doc.setFillColor(13, 20, 34);
    doc.rect(0, 0, pageW, 88, 'F');
    doc.setTextColor(245, 185, 66);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('SOLARSCOPE', 40, 38);
    doc.setTextColor(248, 250, 252);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('Satellite Rooftop Solar Potential & Financial ROI Report', 40, 56);
    doc.setTextColor(148, 163, 184);
    doc.text(`Report ID: ${reportMeta.reportId}  |  Generated: ${reportMeta.generatedAt}`, 40, 72);

    y = 116;

    const addSectionTitle = (title) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text(title, 40, y);
      doc.setDrawColor(203, 213, 225);
      doc.line(40, y + 5, pageW - 40, y + 5);
      y += 22;
    };

    const addKeyValueRow = (leftLabel, leftVal, rightLabel, rightVal) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(100, 116, 139);
      doc.text(leftLabel, 40, y);
      doc.text(rightLabel, 310, y);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(String(leftVal), 165, y);
      doc.text(String(rightVal), 435, y);
      y += 18;
    };

    addSectionTitle('1. Building & Satellite Analysis Summary');
    addKeyValueRow('Building Name:', activeBuilding.name, 'Location:', activeBuilding.city);
    addKeyValueRow(
      'Street Address:',
      activeBuilding.address,
      'Coordinates:',
      formatCoords(activeBuilding.coordinates.lat, activeBuilding.coordinates.lng)
    );
    addKeyValueRow(
      'Total Roof Area:',
      `${formatNumber(activeBuilding.roof.totalAreaSqm)} m²`,
      'Usable Roof Area:',
      `${formatNumber(activeBuilding.roof.usableAreaSqm)} m² (${activeBuilding.roof.utilizationPct}%)`
    );
    addKeyValueRow(
      'Shadow Coverage:',
      `${activeBuilding.roof.shadowCoveragePct}%`,
      'Orientation / Tilt:',
      `${activeBuilding.roof.orientation} / ${activeBuilding.roof.tiltDeg} deg`
    );
    y += 10;

    addSectionTitle('2. Solar Panel Layout & Energy Forecast');
    addKeyValueRow(
      'Proposed Panels:',
      `${formatNumber(panelLayout.panelCount)} modules`,
      'Module Rating:',
      `${panelLayout.installedCapacityKw} kW (${panelLayout.panelEfficiencyPct}% eff.)`
    );
    addKeyValueRow(
      'Est. Annual Yield:',
      formatEnergy(activeBuilding.solar.estimatedAnnualKwh),
      'CO2 Offset:',
      `${activeBuilding.solar.co2OffsetTonsYr} metric tons / yr`
    );
    y += 10;

    // Mini Monthly Bar Chart inside PDF
    addSectionTitle('3. 12-Month Solar Generation Forecast (kWh)');
    const months = activeBuilding.solar.monthlyGeneration;
    const maxKwh = Math.max(...months.map((m) => m.kwh));
    const chartLeft = 44;
    const chartHeight = 76;
    const barW = 32;
    const gap = 10;

    months.forEach((m, idx) => {
      const x = chartLeft + idx * (barW + gap);
      const barH = Math.max(4, Math.round((m.kwh / maxKwh) * chartHeight));
      doc.setFillColor(245, 185, 66);
      doc.rect(x, y + (chartHeight - barH), barW, barH, 'F');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(71, 85, 105);
      doc.text(m.month, x + 7, y + chartHeight + 12);
    });
    y += chartHeight + 34;

    addSectionTitle('4. Financial ROI & Payback Summary (Illustrative Estimates)');
    addKeyValueRow(
      'Total CapEx:',
      formatCurrency(roiResult.totalInstallCost),
      'Est. Subsidy Offset:',
      formatCurrency(roiResult.subsidyAmount)
    );
    addKeyValueRow(
      'Net Investment:',
      formatCurrency(roiResult.netInvestment),
      'Net Annual Benefit:',
      formatCurrency(roiResult.netAnnualBenefit)
    );
    addKeyValueRow(
      'Est. Payback Period:',
      `${roiResult.estimatedPaybackYears} years`,
      '25-Year ROI:',
      `${roiResult.roiPercentage}%`
    );
    addKeyValueRow(
      '25-Yr Gross Savings:',
      formatCurrency(roiResult.projected25YearSavings),
      '25-Yr Net Profit:',
      formatCurrency(roiResult.net25YearProfit)
    );

    // Footer disclaimer
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Disclaimer: Generated by SOLARSCOPE Demo Platform. Values are illustrative engineering and financial estimates.',
      40,
      795
    );

    const filename = `SOLARSCOPE_${activeBuilding.name.replace(/[^a-z0-9]/gi, '_')}.pdf`;
    doc.save(filename);
    notify('PDF Downloaded', `Saved ${filename}`, 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-xl border border-solar-border bg-solar-card p-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-solar-text">
            <FileBarChart2 className="h-4 w-4 text-solar-amber" />
            Executive Solar &amp; Financial Report
          </h2>
          <p className="text-xs text-solar-muted">
            Report ID: <span className="font-mono text-solar-text">{reportMeta.reportId}</span> • Updated{' '}
            {reportMeta.generatedAt}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleGenerateReport}
            disabled={generating}
            className="inline-flex items-center gap-2 rounded-lg border border-solar-border bg-solar-secondary px-3.5 py-2 text-xs font-medium text-solar-text transition hover:border-solar-blue/40 disabled:opacity-60"
          >
            {generating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-solar-amber" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5 text-solar-blue" />
            )}
            Generate Report
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg border border-solar-border bg-solar-secondary px-3.5 py-2 text-xs font-medium text-solar-text transition hover:border-slate-400/40"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Report
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 rounded-lg bg-solar-amber px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-[#f7c65f]"
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Printable Report Sheet */}
      <article className="print-container space-y-6 rounded-xl border border-solar-border bg-solar-card p-6 shadow-panel sm:p-8">
        {/* Report Title & Property Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-solar-border pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-solar-amber">
              SOLARSCOPE Feasibility Assessment
            </p>
            <h3 className="mt-1 text-2xl font-bold text-solar-text">{activeBuilding.name}</h3>
            <p className="mt-1 text-xs text-solar-muted">
              {activeBuilding.address}, {activeBuilding.city} •{' '}
              {formatCoords(activeBuilding.coordinates.lat, activeBuilding.coordinates.lng)}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-solar-success/30 bg-solar-success/10 px-3 py-1 text-xs font-medium text-solar-success">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Status: {activeBuilding.analysisStatus}
            </span>
            <p className="mt-1.5 font-mono text-[11px] text-solar-muted">
              Category: {activeBuilding.category}
            </p>
          </div>
        </div>

        {/* 3 Summary Blocks: Satellite/Roof, Panel Layout, Financial ROI */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="rounded-xl border border-solar-border bg-solar-secondary/40 p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-solar-blue">
              Satellite &amp; Rooftop Report
            </h4>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-solar-muted">Total Roof Area</span>
                <span className="font-mono">{formatNumber(activeBuilding.roof.totalAreaSqm)} m²</span>
              </div>
              <div className="flex justify-between">
                <span className="text-solar-muted">Usable Roof Area</span>
                <span className="font-mono text-solar-amber">
                  {formatNumber(activeBuilding.roof.usableAreaSqm)} m²
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-solar-muted">Roof Utilization</span>
                <span className="font-mono">{formatPercent(activeBuilding.roof.utilizationPct)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-solar-muted">Shadow Coverage</span>
                <span className="font-mono">{formatPercent(activeBuilding.roof.shadowCoveragePct)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-solar-muted">Obstacles Detected</span>
                <span className="font-mono">{activeBuilding.roof.obstacles.length} structures</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-solar-border bg-solar-secondary/40 p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-solar-amber">
              Solar Panel Layout Summary
            </h4>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-solar-muted">Proposed Panel Count</span>
                <span className="font-mono">{formatNumber(panelLayout.panelCount)} panels</span>
              </div>
              <div className="flex justify-between">
                <span className="text-solar-muted">Installed DC Capacity</span>
                <span className="font-mono text-solar-amber">
                  {panelLayout.installedCapacityKw} kW
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-solar-muted">Active PV Surface</span>
                <span className="font-mono">{formatNumber(panelLayout.activePanelAreaSqm)} m²</span>
              </div>
              <div className="flex justify-between">
                <span className="text-solar-muted">Module Efficiency</span>
                <span className="font-mono">{formatPercent(panelLayout.panelEfficiencyPct)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-solar-muted">Est. Annual Yield</span>
                <span className="font-mono text-solar-success">
                  {formatEnergy(activeBuilding.solar.estimatedAnnualKwh)}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-solar-border bg-solar-secondary/40 p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-solar-success">
              Financial ROI Report
            </h4>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-solar-muted">Total CapEx</span>
                <span className="font-mono">{formatCurrency(roiResult.totalInstallCost)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-solar-muted">Net Initial Investment</span>
                <span className="font-mono text-solar-amber">
                  {formatCurrency(roiResult.netInvestment)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-solar-muted">Net Annual Benefit</span>
                <span className="font-mono text-solar-success">
                  {formatCurrency(roiResult.netAnnualBenefit)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-solar-muted">Estimated Payback</span>
                <span className="font-mono">{roiResult.estimatedPaybackYears} years</span>
              </div>
              <div className="flex justify-between">
                <span className="text-solar-muted">25-Year ROI</span>
                <span className="font-mono text-solar-success">{roiResult.roiPercentage}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Generation Forecast Chart */}
        <div className="rounded-xl border border-solar-border bg-solar-sidebar p-5">
          <h4 className="text-sm font-semibold text-solar-text">
            12-Month Energy Generation Forecast
          </h4>
          <p className="mb-3 text-xs text-solar-muted">
            Expected monthly kWh yield vs. building electricity demand (demo forecast)
          </p>
          <SolarChart
            type="bar"
            data={activeBuilding.solar.monthlyGeneration}
            xKey="month"
            height={250}
            showLegend
            yFormatter={(v) => `${formatNumber(Math.round(v / 1000))}k`}
            series={[
              { key: 'kwh', label: 'Solar Yield (kWh)', color: '#F5B942' },
              { key: 'consumptionKwh', label: 'Facility Demand (kWh)', color: '#38BDF8' },
            ]}
          />
        </div>

        <p className="border-t border-solar-border pt-4 text-[11px] text-solar-muted">
          Note: All geospatial, engineering, and financial figures presented in this report are illustrative demo estimates produced by SOLARSCOPE for feasibility visualization. Final engineering designs and utility incentives require site-level verification.
        </p>
      </article>
    </div>
  );
}

export default Reports;
