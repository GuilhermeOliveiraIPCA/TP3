import { Component } from '@angular/core';
import { HeaderComponent } from './components/header/header';
import { PortfolioTableComponent } from './components/portfolio-table/portfolio-table';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [HeaderComponent, PortfolioTableComponent],
  template: `
    <app-header />
    <main class="main-content">
      <div class="container">
        <app-portfolio-table />
      </div>
    </main>
  `,
  styles: [`
    .main-content {
      padding: 2rem 1rem;
      min-height: calc(100vh - 80px);
      background: #f2f6fc;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      background: #fff;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 2px 16px rgba(0,0,0,0.07);
    }
  `]
})
export class App {}
