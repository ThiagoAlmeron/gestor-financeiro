import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Categoria, categoriasDoTipo } from '../../models/categorias';
import { Movimentacao, NovaMovimentacao, TipoMovimentacao } from '../../models/movimentacao.model';

/** Data de hoje no fuso local, no formato AAAA-MM-DD (usado pelo input type="date"). */
function hoje(): string {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

type CampoFormulario = 'tipo' | 'categoria' | 'descricao' | 'valor' | 'data';

/** Formulário de cadastro e edição de movimentações. */
@Component({
  selector: 'app-form-movimentacao',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './form-movimentacao.component.html',
  styleUrl: './form-movimentacao.component.css',
})
export class FormMovimentacaoComponent {
  private readonly fb = inject(FormBuilder);

  @Output() salvar = new EventEmitter<NovaMovimentacao>();
  @Output() cancelar = new EventEmitter<void>();

  emEdicao: Movimentacao | null = null;
  categoriasDisponiveis: Categoria[] = categoriasDoTipo('despesa');

  readonly form = this.fb.nonNullable.group({
    tipo: ['despesa' as TipoMovimentacao, Validators.required],
    categoria: ['', Validators.required],
    descricao: ['', [Validators.required, Validators.maxLength(100)]],
    valor: [null as number | null, [Validators.required, Validators.min(0.01)]],
    data: [hoje(), Validators.required],
  });

  constructor() {
    // Ao trocar receita/despesa, a lista de categorias muda; limpa a categoria se ela não servir mais
    this.form.controls.tipo.valueChanges.pipe(takeUntilDestroyed()).subscribe((tipo) => {
      this.categoriasDisponiveis = categoriasDoTipo(tipo);
      const atual = this.form.controls.categoria.value;
      if (!this.categoriasDisponiveis.some((c) => c.nome === atual)) {
        this.form.controls.categoria.setValue('');
      }
    });
  }

  /** Recebe a movimentação a editar (ou null para voltar ao modo de cadastro). */
  @Input() set movimentacao(m: Movimentacao | null) {
    this.emEdicao = m;
    if (m) {
      this.form.setValue({
        tipo: m.tipo,
        categoria: m.categoria,
        descricao: m.descricao,
        valor: m.valor,
        data: m.data.slice(0, 10),
      });
    } else {
      this.limpar();
    }
  }

  enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.salvar.emit({
      descricao: v.descricao.trim(),
      valor: Number(v.valor),
      tipo: v.tipo,
      categoria: v.categoria,
      data: v.data,
    });
  }

  /** Volta o formulário ao estado inicial (chamado pelo componente pai após salvar). */
  limpar(): void {
    this.form.reset({ tipo: 'despesa', categoria: '', descricao: '', valor: null, data: hoje() });
  }

  /** Mostra erro de um campo só depois que o usuário mexeu nele. */
  invalido(campo: CampoFormulario): boolean {
    const controle = this.form.controls[campo];
    return controle.invalid && (controle.touched || controle.dirty);
  }
}
