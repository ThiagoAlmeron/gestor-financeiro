import { Component, Input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';

import { Resumo } from '../../models/movimentacao.model';

/** Cards com saldo, total de entradas e total de saídas. */
@Component({
  selector: 'app-resumo-saldo',
  standalone: true,
  imports: [CurrencyPipe],
  template: `
    <section class="cards">
      <article class="card saldo" [class.negativo]="(resumo?.saldo ?? 0) < 0">
        <span class="rotulo">Saldo</span>
        <strong>{{ resumo?.saldo ?? 0 | currency }}</strong>
        <small>{{ resumo?.quantidade ?? 0 }} movimentações</small>
      </article>
      <article class="card entradas">
        <span class="rotulo">Entradas</span>
        <strong>{{ resumo?.totalReceitas ?? 0 | currency }}</strong>
      </article>
      <article class="card saidas">
        <span class="rotulo">Saídas</span>
        <strong>{{ resumo?.totalDespesas ?? 0 | currency }}</strong>
      </article>
    </section>
  `,
  styles: `
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; }
    .card { background: var(--superficie); border-radius: var(--raio); padding: 1rem 1.25rem;
            box-shadow: var(--sombra); display: flex; flex-direction: column; gap: .25rem;
            border-top: 4px solid var(--borda); }
    .rotulo { font-size: .85rem; color: var(--texto-suave); text-transform: uppercase; letter-spacing: .04em; }
    strong { font-size: 1.6rem; }
    small { color: var(--texto-suave); }
    .saldo { border-top-color: var(--positivo); }
    .saldo strong { color: var(--positivo); }
    .saldo.negativo { border-top-color: var(--negativo); }
    .saldo.negativo strong { color: var(--negativo); }
    .entradas { border-top-color: var(--positivo); }
    .saidas { border-top-color: var(--negativo); }
  `,
})
export class ResumoSaldoComponent {
  @Input() resumo: Resumo | null = null;
}
