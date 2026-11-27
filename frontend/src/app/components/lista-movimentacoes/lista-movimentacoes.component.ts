import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { categoriasDoTipo, corDaCategoria } from '../../models/categorias';
import { Filtros, Movimentacao, TipoMovimentacao } from '../../models/movimentacao.model';

/** Tabela de movimentações com filtros e cor por categoria. */
@Component({
  selector: 'app-lista-movimentacoes',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule],
  templateUrl: './lista-movimentacoes.component.html',
  styleUrl: './lista-movimentacoes.component.css',
})
export class ListaMovimentacoesComponent {
  @Input() movimentacoes: Movimentacao[] = [];
  @Input() filtros: Filtros = { tipo: '', categoria: '' };
  @Input() idEmEdicao: string | null = null;

  @Output() filtrar = new EventEmitter<Filtros>();
  @Output() editar = new EventEmitter<Movimentacao>();
  @Output() excluir = new EventEmitter<Movimentacao>();

  readonly corDaCategoria = corDaCategoria;

  get categoriasDoFiltro() {
    return categoriasDoTipo(this.filtros.tipo);
  }

  mudarTipo(tipo: TipoMovimentacao | ''): void {
    // Se a categoria escolhida não pertence ao novo tipo, ela é descartada
    const categoriaValida = categoriasDoTipo(tipo).some((c) => c.nome === this.filtros.categoria);
    this.filtrar.emit({ tipo, categoria: categoriaValida ? this.filtros.categoria : '' });
  }

  mudarCategoria(categoria: string): void {
    this.filtrar.emit({ ...this.filtros, categoria });
  }

  limparFiltros(): void {
    this.filtrar.emit({ tipo: '', categoria: '' });
  }
}
