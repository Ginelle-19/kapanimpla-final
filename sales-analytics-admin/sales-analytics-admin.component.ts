import { Component, ElementRef, OnInit } from '@angular/core';
import { ChartConfiguration, ChartOptions, ChartType } from 'chart.js';
import { SalesService } from '../services/sales.service';
import { CommonModule } from '@angular/common';
import { NgChartsModule } from 'ng2-charts';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-sales-analytics-admin',
  standalone: true,
  imports: [CommonModule, NgChartsModule],
  templateUrl: './sales-analytics-admin.component.html',
  styleUrls: ['./sales-analytics-admin.component.css']
})
export class SalesAnalyticsAdminComponent implements OnInit {
  filter: 'today' | 'week' | 'month' | 'year' = 'today';

  totalDailySales = 0;
  totalWeeklySales = 0;
  totalMonthlySales = 0;
  totalYearlySales = 0;
  soldProducts: any[] = [];


  salesTrend: any[] = [];          // ✅ ADD THIS
  categoryBreakdown: any[] = []; 
  // Line Chart Data
  lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Daily Sales',
        fill: true,
        tension: 0.4,
        borderColor: '#42A5F5',
        backgroundColor: 'rgba(66,165,245,0.4)',
      },
    ],
  };
  lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    plugins: {
      legend: { display: true },
    },
  };
  lineChartType: 'line' = 'line';

  // Pie Chart Data
  pieChartData: ChartConfiguration<'pie'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: [
          '#42A5F5',
          '#66BB6A',
          '#FFA726',
          '#EF5350',
          '#AB47BC',
        ],
      },
    ],
  };
  pieChartOptions: ChartOptions<'pie'> = { responsive: true };
  pieChartType: 'pie' = 'pie';

  topProducts: any[] = [];

  constructor(private salesService: SalesService,  private el: ElementRef) {}

  ngOnInit(): void {
    this.loadSalesData(this.filter);
  }

  applyFilter(newFilter: 'today' | 'week' | 'month' | 'year') {
    this.filter = newFilter;
    this.loadSalesData(this.filter);
  }

loadSalesData(filter: 'today' | 'week' | 'month' | 'year') {
  this.salesService.getSalesAnalytics(filter).subscribe((data: any) => {

    // Totals
    this.totalDailySales = data.totalDaily;
    this.totalWeeklySales = data.totalWeekly;
    this.totalMonthlySales = data.totalMonthly;
    this.totalYearlySales = data.totalYearly;


    this.salesTrend = data.salesTrend; 
    this.categoryBreakdown = data.categoryBreakdown;

    // Line Chart
    this.lineChartData = { // Create a new object
      labels: data.salesTrend.map((d: any) => d.date),
      datasets: [
        {
          data: data.salesTrend.map((d: any) => +d.total), // Convert to numbers
          label: 'Daily Sales',
          fill: true,
          tension: 0.4,
          borderColor: '#42A5F5',
          backgroundColor: 'rgba(66,165,245,0.4)',
        },
      ],
    };

    // Pie Chart
    this.pieChartData = { // Create a new object
      labels: data.categoryBreakdown.map((c: any) => c.category),
      datasets: [
        {
          data: data.categoryBreakdown.map((c: any) => +c.total), // Convert to numbers
          backgroundColor: [
            '#42A5F5',
            '#66BB6A',
            '#FFA726',
            '#EF5350',
            '#AB47BC',
          ],
        },
      ],
    };

   // Sold Products (per filter)
if (data.soldProducts && Array.isArray(data.soldProducts)) {
  this.soldProducts = data.soldProducts.map((p: any) => ({
    name: p.name,
    category: p.category,
    totalQuantity: +p.total_quantity,
    totalSales: +p.total_sales
  }));
} else {
  this.soldProducts = [];
}
});
}

downloadPDF(): void {
    const data = this.el.nativeElement.querySelector('#analyticsReport');
      const now = new Date();
      const pad = (n: number) => n.toString().padStart(2, '0');
      const dateStr =
        pad(now.getMonth() + 1) +   // MM  (month is 0-based)
        pad(now.getDate()) +        // DD
        pad(now.getFullYear() % 100) + // YY (last two digits)
        pad(now.getHours()) +       // HH
        pad(now.getSeconds());

    html2canvas(data, {
      scale: 2,                 // sharper output
      backgroundColor: '#ffffff'
    }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');

      
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`sales-analytics-${dateStr}.pdf`);
    });
  }

  getFilterLabel(key: string): string {
  switch (key) {
    case 'today': return 'Today';
    case 'week': return 'This Week';
    case 'month': return 'This Month';
    case 'year': return 'This Year';
    default: return 'Select Filter';
  }
}

}
