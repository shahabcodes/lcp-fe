import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';

import { MockDataService } from '../../core/services/mock-data.service';
import { AuthService } from '../../core/auth/auth.service';
import { FormatCurrencyPipe, RelativeTimePipe } from '../../shared/pipes/format.pipe';
import { StatusBadgePipe } from '../../shared/pipes/lookup.pipe';

interface StatCard {
  title: string;
  value: string;
  icon: string;
  color: string;
  trend?: number;
  trendLabel?: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    CardModule,
    ButtonModule,
    ChartModule,
    TableModule,
    TagModule,
    FormatCurrencyPipe,
    RelativeTimePipe,
    StatusBadgePipe,
  ],
  template: `
    <div class="dashboard">
      <div class="dashboard-header">
        <div>
          <h1>Welcome back, {{ userName() }}</h1>
          <p>Here's what's happening with your platform today.</p>
        </div>
        <div class="header-actions">
          <p-button
            icon="pi pi-plus"
            label="New Screen"
            routerLink="/builder/new"
          ></p-button>
        </div>
      </div>

      <!-- Stats Grid -->
      <div class="stats-grid">
        @for (stat of stats(); track stat.title) {
          <div class="stat-card" [style.--stat-color]="stat.color">
            <div class="stat-icon">
              <i [class]="stat.icon"></i>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ stat.value }}</span>
              <span class="stat-title">{{ stat.title }}</span>
              @if (stat.trend !== undefined) {
                <span class="stat-trend" [class.positive]="stat.trend > 0" [class.negative]="stat.trend < 0">
                  <i [class]="stat.trend >= 0 ? 'pi pi-arrow-up' : 'pi pi-arrow-down'"></i>
                  {{ stat.trend > 0 ? '+' : '' }}{{ stat.trend }}% {{ stat.trendLabel }}
                </span>
              }
            </div>
          </div>
        }
      </div>

      <!-- Charts Row -->
      <div class="charts-row">
        <p-card header="Revenue Overview" styleClass="chart-card">
          <p-chart type="line" [data]="revenueChartData" [options]="chartOptions"></p-chart>
        </p-card>
        <p-card header="Orders by Status" styleClass="chart-card">
          <p-chart type="doughnut" [data]="orderStatusChartData" [options]="doughnutOptions"></p-chart>
        </p-card>
      </div>

      <!-- Recent Orders -->
      <p-card header="Recent Orders" styleClass="orders-card">
        <p-table [value]="recentOrders()" [rows]="5">
          <ng-template pTemplate="header">
            <tr>
              <th>Order #</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-order>
            <tr>
              <td>
                <strong>{{ order.orderNumber }}</strong>
              </td>
              <td>{{ order.customerName }}</td>
              <td>{{ order.orderDate | relativeTime }}</td>
              <td>{{ order.total | formatCurrency }}</td>
              <td>
                <p-tag
                  [value]="(order.status | statusBadge).label"
                  [severity]="(order.status | statusBadge).severity"
                ></p-tag>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </p-card>

      <!-- Quick Actions -->
      <div class="quick-actions">
        <p-card header="Quick Actions">
          <div class="action-grid">
            <a routerLink="/builder" class="action-item">
              <i class="pi pi-desktop"></i>
              <span>Screen Builder</span>
            </a>
            <a routerLink="/crud-generator" class="action-item">
              <i class="pi pi-database"></i>
              <span>CRUD Generator</span>
            </a>
            <a routerLink="/screen/orders-list" class="action-item">
              <i class="pi pi-shopping-cart"></i>
              <span>Orders</span>
            </a>
            <a routerLink="/screen/products-list" class="action-item">
              <i class="pi pi-box"></i>
              <span>Products</span>
            </a>
          </div>
        </p-card>
      </div>
    </div>
  `,
  styles: [`
    .dashboard {
      padding: 1.5rem;
    }

    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.5rem;
    }

    .dashboard-header h1 {
      margin: 0 0 0.25rem 0;
      font-size: 1.5rem;
      color: #1e293b;
    }

    .dashboard-header p {
      margin: 0;
      color: #64748b;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 1.5rem;
      margin-bottom: 1.5rem;
    }

    .stat-card {
      background: #ffffff;
      border-radius: 0.75rem;
      padding: 1.5rem;
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .stat-icon {
      width: 3rem;
      height: 3rem;
      border-radius: 0.75rem;
      background: var(--stat-color, #4f46e5);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      flex-shrink: 0;
    }

    .stat-icon i {
      font-size: 1.25rem;
    }

    .stat-content {
      display: flex;
      flex-direction: column;
    }

    .stat-value {
      font-size: 1.75rem;
      font-weight: 700;
      color: #1e293b;
      line-height: 1.2;
    }

    .stat-title {
      font-size: 0.875rem;
      color: #64748b;
      margin-top: 0.25rem;
    }

    .stat-trend {
      font-size: 0.75rem;
      display: flex;
      align-items: center;
      gap: 0.25rem;
      margin-top: 0.5rem;
    }

    .stat-trend.positive {
      color: #10b981;
    }

    .stat-trend.negative {
      color: #ef4444;
    }

    .charts-row {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 1.5rem;
      margin-bottom: 1.5rem;
    }

    :host ::ng-deep .chart-card {
      height: 100%;
    }

    :host ::ng-deep .orders-card {
      margin-bottom: 1.5rem;
    }

    .action-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 1rem;
    }

    .action-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      padding: 1.5rem;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 0.75rem;
      text-decoration: none;
      color: #475569;
      transition: all 0.2s;
    }

    .action-item:hover {
      background: #f1f5f9;
      border-color: #cbd5e1;
      transform: translateY(-2px);
    }

    .action-item i {
      font-size: 1.5rem;
      color: #4f46e5;
    }

    .action-item span {
      font-weight: 500;
    }

    @media (max-width: 768px) {
      .charts-row {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export class DashboardComponent implements OnInit {
  userName = signal('');
  stats = signal<StatCard[]>([]);
  recentOrders = signal<unknown[]>([]);

  revenueChartData: unknown;
  orderStatusChartData: unknown;
  chartOptions: unknown;
  doughnutOptions: unknown;

  constructor(
    private mockDataService: MockDataService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.userName.set(this.authService.user()?.firstName ?? 'User');
    this.loadDashboardData();
    this.initCharts();
  }

  loadDashboardData(): void {
    this.mockDataService.executeStoredProcedure('sp_GetDashboardStats', {}).subscribe({
      next: (response) => {
        const data = response.data as {
          totalOrders: number;
          totalRevenue: number;
          totalCustomers: number;
          totalProducts: number;
          recentOrders: unknown[];
        };

        this.stats.set([
          {
            title: 'Total Orders',
            value: data.totalOrders.toLocaleString(),
            icon: 'pi pi-shopping-cart',
            color: '#4f46e5',
            trend: 12,
            trendLabel: 'vs last month',
          },
          {
            title: 'Revenue',
            value: '$' + data.totalRevenue.toLocaleString(),
            icon: 'pi pi-dollar',
            color: '#10b981',
            trend: 8,
            trendLabel: 'vs last month',
          },
          {
            title: 'Customers',
            value: data.totalCustomers.toLocaleString(),
            icon: 'pi pi-users',
            color: '#f59e0b',
            trend: 5,
            trendLabel: 'vs last month',
          },
          {
            title: 'Products',
            value: data.totalProducts.toLocaleString(),
            icon: 'pi pi-box',
            color: '#8b5cf6',
            trend: -2,
            trendLabel: 'vs last month',
          },
        ]);

        this.recentOrders.set(data.recentOrders);
      },
    });
  }

  initCharts(): void {
    this.revenueChartData = {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      datasets: [
        {
          label: 'Revenue',
          data: [12000, 19000, 15000, 22000, 18000, 25000],
          fill: true,
          borderColor: '#4f46e5',
          backgroundColor: 'rgba(79, 70, 229, 0.1)',
          tension: 0.4,
        },
      ],
    };

    this.orderStatusChartData = {
      labels: ['Completed', 'Processing', 'Pending', 'Cancelled'],
      datasets: [
        {
          data: [45, 25, 20, 10],
          backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'],
        },
      ],
    };

    this.chartOptions = {
      maintainAspectRatio: false,
      aspectRatio: 2,
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: '#f1f5f9',
          },
        },
        x: {
          grid: {
            display: false,
          },
        },
      },
    };

    this.doughnutOptions = {
      maintainAspectRatio: false,
      aspectRatio: 1,
      plugins: {
        legend: {
          position: 'bottom',
        },
      },
    };
  }
}
