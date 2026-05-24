import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface StockPosition {
  _id?: string;
  ticker: string;
  empresa: string;
  dataCompra: string;
  quantidade: number;
  precoCompra: number;
}

export interface StockRow extends StockPosition {
  total: number;
  cotacaoAtual: number | null;
  valor: number | null;
  variacao: number | null;
  loading: boolean;
  error: boolean;
}

@Injectable({ providedIn: 'root' })
export class StockService {
  private readonly ALPHA_KEY = 'LUUSJUNNSA8VSS1T';
  private readonly API_URL = 'http://localhost:3000/api/carteira';

  constructor(private http: HttpClient) {}

  // MongoDB
  getCarteira(): Observable<StockPosition[]> {
    return this.http.get<StockPosition[]>(this.API_URL);
  }

  addStock(stock: StockPosition): Observable<StockPosition> {
    return this.http.post<StockPosition>(this.API_URL, stock);
  }

  removeStock(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/${id}`);
  }

  importCarteira(carteira: StockPosition[]): Observable<StockPosition[]> {
    return this.http.post<StockPosition[]>(`${this.API_URL}/importar`, { carteira });
  }

  // Alpha Vantage
  getQuote(ticker: string): Observable<number | null> {
    const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${ticker}&apikey=${this.ALPHA_KEY}`;
    return this.http.get<any>(url).pipe(
      map(res => {
        const price = res?.['Global Quote']?.['05. price'];
        return price ? parseFloat(price) : null;
      }),
      catchError(() => of(null))
    );
  }

  loadFromFile(file: File): Observable<StockPosition[]> {
    return new Observable(observer => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          observer.next(data.carteira || []);
          observer.complete();
        } catch {
          observer.error('Ficheiro JSON inválido');
        }
      };
      reader.onerror = () => observer.error('Erro ao ler ficheiro');
      reader.readAsText(file);
    });
  }
}
