import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StockService, StockPosition, StockRow } from '../../services/stock';

@Component({
  selector: 'app-portfolio-table',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './portfolio-table.html',
  styleUrl: './portfolio-table.scss'
})
export class PortfolioTableComponent implements OnInit {
  rows: StockRow[] = [];
  showAddForm = false;
  loadingAll = false;

  newStock: StockPosition = {
    ticker: '', empresa: '', dataCompra: '', quantidade: 0, precoCompra: 0
  };

  constructor(private stockService: StockService) {}

  ngOnInit() {
    this.loadFromMongo();
  }

  loadFromMongo() {
    this.stockService.getCarteira().subscribe({
      next: (positions) => {
        this.rows = positions.map(p => ({
          ...p,
          total: p.quantidade * p.precoCompra,
          cotacaoAtual: null, valor: null, variacao: null, loading: false, error: false
        }));
        this.refreshAll();
      },
      error: () => alert('Erro ao ligar ao servidor. Certifica-te que o backend está a correr (node server.js)')
    });
  }

  refreshAll() {
    if (this.rows.length === 0) return;
    this.loadingAll = true;
    let pending = this.rows.length;

    this.rows.forEach(row => {
      row.loading = true;
      row.error = false;
      this.stockService.getQuote(row.ticker).subscribe({
        next: (price) => {
          if (price !== null) {
            row.cotacaoAtual = price;
            row.valor = row.quantidade * price;
            row.variacao = ((row.valor / row.total) - 1) * 100;
          } else {
            row.cotacaoAtual = row.precoCompra;
            row.valor = row.total;
            row.variacao = 0;
            row.error = true;
          }
          row.loading = false;
          if (--pending === 0) this.loadingAll = false;
        },
        error: () => {
          row.cotacaoAtual = row.precoCompra;
          row.valor = row.total;
          row.variacao = 0;
          row.error = true;
          row.loading = false;
          if (--pending === 0) this.loadingAll = false;
        }
      });
    });
  }

  addStock() {
    if (!this.newStock.ticker || !this.newStock.empresa || this.newStock.quantidade <= 0 || this.newStock.precoCompra <= 0) return;

    this.stockService.addStock(this.newStock).subscribe({
      next: (saved) => {
        const row: StockRow = {
          ...saved,
          total: saved.quantidade * saved.precoCompra,
          cotacaoAtual: null, valor: null, variacao: null, loading: true, error: false
        };
        this.rows.push(row);
        this.newStock = { ticker: '', empresa: '', dataCompra: '', quantidade: 0, precoCompra: 0 };
        this.showAddForm = false;

        this.stockService.getQuote(row.ticker).subscribe({
          next: (price) => {
            if (price !== null) {
              row.cotacaoAtual = price;
              row.valor = row.quantidade * price;
              row.variacao = ((row.valor / row.total) - 1) * 100;
            } else {
              row.cotacaoAtual = row.precoCompra;
              row.valor = row.total;
              row.variacao = 0;
              row.error = true;
            }
            row.loading = false;
          },
          error: () => { row.loading = false; row.error = true; }
        });
      },
      error: () => alert('Erro ao guardar no MongoDB')
    });
  }

  removeRow(i: number) {
    const row = this.rows[i];
    if (!row._id) return;
    this.stockService.removeStock(row._id).subscribe({
      next: () => this.rows.splice(i, 1),
      error: () => alert('Erro ao remover do MongoDB')
    });
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
    this.stockService.loadFromFile(input.files[0]).subscribe({
      next: (positions) => {
        this.stockService.importCarteira(positions).subscribe({
          next: (saved) => {
            this.rows = saved.map(p => ({
              ...p,
              total: p.quantidade * p.precoCompra,
              cotacaoAtual: null, valor: null, variacao: null, loading: false, error: false
            }));
            this.refreshAll();
          },
          error: () => alert('Erro ao importar para MongoDB')
        });
      },
      error: (e) => alert(e)
    });
    input.value = '';
  }

  exportJson() {
    const positions = this.rows.map(r => ({
      ticker: r.ticker, empresa: r.empresa, dataCompra: r.dataCompra,
      quantidade: r.quantidade, precoCompra: r.precoCompra
    }));
    const blob = new Blob([JSON.stringify({ carteira: positions }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'carteira.json'; a.click();
    URL.revokeObjectURL(url);
  }

  get totalCompra(): number { return this.rows.reduce((s, r) => s + r.total, 0); }
  get totalValor(): number { return this.rows.reduce((s, r) => s + (r.valor ?? r.total), 0); }
  get totalVariacao(): number {
    if (this.totalCompra === 0) return 0;
    return ((this.totalValor / this.totalCompra) - 1) * 100;
  }

  variacaoClass(v: number | null): string {
    if (v === null) return '';
    if (v > 0) return 'positive';
    if (v < 0) return 'negative';
    return 'neutral';
  }

  variacaoSymbol(v: number | null): string {
    if (v === null) return '';
    if (v > 0) return '▲';
    if (v < 0) return '▼';
    return '—';
  }
}
