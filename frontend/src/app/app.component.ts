import { Component, OnInit, ViewChild, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';

import { environment } from '../environments/environment';
import { Filtros, Movimentacao, NovaMovimentacao, Resumo } from './models/movimentacao.model';
import { MovimentacaoService } from './services/movimentacao.service';
import { ResumoSaldoComponent } from './components/resumo-saldo/resumo-saldo.component';
import { FormMovimentacaoComponent } from './components/form-movimentacao/form-movimentacao.component';
import { ListaMovimentacoesComponent } from './components/lista-movimentacoes/lista-movimentacoes.component';
import { GraficoCategoriasComponent } from './components/grafico-categorias/grafico-categorias.component';

/**
 * Componente raiz: guarda o estado da tela e coordena os componentes filhos.
 * Toda comunicação com a API passa pelo MovimentacaoService.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ResumoSaldoComponent, FormMovimentacaoComponent, ListaMovimentacoesComponent, GraficoCategoriasComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  private readonly service = inject(MovimentacaoService);

  @ViewChild(FormMovimentacaoComponent) private formulario?: FormMovimentacaoComponent;

  readonly movimentacoes = signal<Movimentacao[]>([]);
  readonly resumo = signal<Resumo | null>(null);
  readonly filtros = signal<Filtros>({ tipo: '', categoria: '' });
  readonly emEdicao = signal<Movimentacao | null>(null);
  readonly carregando = signal(false);
  readonly mensagemErro = signal('');

  ngOnInit(): void {
    this.carregar();
  }

  /** Busca a lista (com filtros) e o resumo em paralelo. */
  carregar(): void {
    this.carregando.set(true);
    forkJoin({
      lista: this.service.listar(this.filtros()),
      resumo: this.service.resumo(),
    }).subscribe({
      next: ({ lista, resumo }) => {
        this.movimentacoes.set(lista);
        this.resumo.set(resumo);
        this.mensagemErro.set('');
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => this.tratarErro(erro),
    });
  }

  aoFiltrar(filtros: Filtros): void {
    this.filtros.set(filtros);
    this.carregar();
  }

  aoSalvar(dados: NovaMovimentacao): void {
    const edicao = this.emEdicao();
    const requisicao = edicao ? this.service.atualizar(edicao._id, dados) : this.service.criar(dados);

    requisicao.subscribe({
      next: () => {
        this.emEdicao.set(null);
        this.formulario?.limpar();
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.tratarErro(erro),
    });
  }

  aoEditar(movimentacao: Movimentacao): void {
    this.emEdicao.set(movimentacao);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  aoCancelarEdicao(): void {
    this.emEdicao.set(null);
  }

  aoExcluir(movimentacao: Movimentacao): void {
    if (!confirm(`Excluir "${movimentacao.descricao}"?`)) {
      return;
    }
    this.service.remover(movimentacao._id).subscribe({
      next: () => {
        if (this.emEdicao()?._id === movimentacao._id) {
          this.emEdicao.set(null);
        }
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.tratarErro(erro),
    });
  }

  /** Converte o erro HTTP em uma mensagem legível para o usuário. */
  private tratarErro(erro: HttpErrorResponse): void {
    this.carregando.set(false);
    if (erro.status === 0) {
      this.mensagemErro.set(`Não foi possível conectar à API em ${environment.apiUrl}. O backend está rodando?`);
    } else if (Array.isArray(erro.error?.detalhes)) {
      this.mensagemErro.set(erro.error.detalhes.join(' '));
    } else {
      this.mensagemErro.set(erro.error?.erro ?? `Erro inesperado (HTTP ${erro.status}).`);
    }
  }
}
