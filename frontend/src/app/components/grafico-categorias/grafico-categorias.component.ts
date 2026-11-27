import { AfterViewInit, Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild } from '@angular/core';
import { ArcElement, Chart, Legend, PieController, Tooltip } from 'chart.js';

import { corDaCategoria } from '../../models/categorias';
import { TipoMovimentacao, TotalCategoria } from '../../models/movimentacao.model';

// Registra só as partes do Chart.js usadas no gráfico de pizza (deixa o bundle menor)
Chart.register(PieController, ArcElement, Tooltip, Legend);

const formatarReais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** Bônus: gráfico de pizza com o total por categoria (despesas ou receitas). */
@Component({
  selector: 'app-grafico-categorias',
  standalone: true,
  template: `
    <section class="painel">
      <div class="cabecalho">
        <h2>Por categoria</h2>
        <div class="alternar">
          <button type="button" [class.ativo]="tipo === 'despesa'" (click)="mostrar('despesa')">Saídas</button>
          <button type="button" [class.ativo]="tipo === 'receita'" (click)="mostrar('receita')">Entradas</button>
        </div>
      </div>
      <div class="area">
        <canvas #canvas aria-label="Gráfico de pizza por categoria" role="img"></canvas>
        @if (dadosDoTipo.length === 0) {
          <p class="vazio">Sem {{ tipo === 'despesa' ? 'saídas' : 'entradas' }} para exibir.</p>
        }
      </div>
    </section>
  `,
  styles: `
    .cabecalho { display: flex; justify-content: space-between; align-items: center; margin-bottom: .75rem; }
    h2 { margin: 0; font-size: 1.15rem; }
    .alternar { display: flex; border: 1px solid var(--borda); border-radius: var(--raio); overflow: hidden; }
    .alternar button { border: none; background: none; padding: .35rem .8rem; cursor: pointer; font-weight: 600; color: var(--texto-suave); }
    .alternar button.ativo { background: var(--primaria); color: #fff; }
    .area { position: relative; height: 300px; }
    .vazio { position: absolute; inset: 0; display: grid; place-items: center; margin: 0; color: var(--texto-suave); background: var(--superficie); }
  `,
})
export class GraficoCategoriasComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() porCategoria: TotalCategoria[] = [];
  @ViewChild('canvas') private canvas?: ElementRef<HTMLCanvasElement>;

  tipo: TipoMovimentacao = 'despesa';
  private grafico?: Chart<'pie', number[], string>;

  get dadosDoTipo(): TotalCategoria[] {
    return this.porCategoria.filter((c) => c.tipo === this.tipo);
  }

  ngAfterViewInit(): void {
    this.desenhar();
  }

  ngOnChanges(): void {
    this.desenhar(); // dados novos vindos da API
  }

  ngOnDestroy(): void {
    this.grafico?.destroy();
  }

  mostrar(tipo: TipoMovimentacao): void {
    this.tipo = tipo;
    this.desenhar();
  }

  private desenhar(): void {
    if (!this.canvas) {
      return; // o canvas ainda não existe (primeiro ngOnChanges acontece antes da view)
    }
    const dados = this.dadosDoTipo;
    const rotulos = dados.map((d) => d.categoria);
    const valores = dados.map((d) => d.total);
    const cores = dados.map((d) => corDaCategoria(d.categoria));

    if (this.grafico) {
      this.grafico.data.labels = rotulos;
      this.grafico.data.datasets[0].data = valores;
      this.grafico.data.datasets[0].backgroundColor = cores;
      this.grafico.update();
      return;
    }

    this.grafico = new Chart<'pie', number[], string>(this.canvas.nativeElement, {
      type: 'pie',
      data: {
        labels: rotulos,
        datasets: [{ data: valores, backgroundColor: cores, borderColor: '#fff', borderWidth: 2 }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' },
          tooltip: {
            callbacks: {
              label: (contexto) => {
                const valor = contexto.parsed;
                const total = (contexto.dataset.data as number[]).reduce((soma, v) => soma + v, 0);
                const percentual = total ? ((valor / total) * 100).toFixed(1).replace('.', ',') : '0';
                return ` ${contexto.label}: ${formatarReais.format(valor)} (${percentual}%)`;
              },
            },
          },
        },
      },
    });
  }
}
