"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  calcularMercadoLivre,
  MetodoCalculo,
  TipoAnuncio,
  TipoFiscal,
} from "../lib/calculosMercadoLivre";

type FormState = {
  custoProduto: number;
  custoEmbalagem: number;
  custoFrete: number;
  outrosCustos: number;
  custoOperacionalMercadoLivre: number;
  comissao: number;
  imposto: number;
  margemDesejada: number;
  precoVenda: number;
  lucroDesejado: number;
  roas: number;
  investimentoMensalDisponivel: number;
  precoMercado: number;
  vendasMes: number;
  quantidadeKit: number;
};

function moeda(valor: number) {
  const seguro = Number.isFinite(valor) ? valor : 0;

  return seguro.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function numero(valor: number, casas = 1) {
  const seguro = Number.isFinite(valor) ? valor : 0;

  return seguro.toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
}

function Campo({
  label,
  value,
  onChange,
  prefixo,
  sufixo,
  ajuda,
  icone,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  prefixo?: string;
  sufixo?: string;
  ajuda?: string;
  icone?: ReactNode;
}) {
  const [texto, setTexto] = useState("");

  useEffect(() => {
    if (Number.isNaN(value)) {
      setTexto("");
      return;
    }

    setTexto(String(value).replace(".", ","));
  }, [value]);

  function tratarMudanca(valorDigitado: string) {
    const valorPermitido = valorDigitado.replace(/[^\d,.]/g, "");
    const partes = valorPermitido.split(/[,.]/);

    if (partes.length > 2) return;

    setTexto(valorPermitido);

    if (valorPermitido === "") {
      onChange(Number.NaN);
      return;
    }

    const numeroConvertido = Number(valorPermitido.replace(",", "."));

    if (Number.isFinite(numeroConvertido)) {
      onChange(numeroConvertido);
    }
  }

  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-slate-700">
        {icone && (
          <span className="flex h-4 w-4 items-center justify-center text-slate-400">
            {icone}
          </span>
        )}
        <span>{label}</span>
      </span>

      <div className="flex items-center rounded-2xl border border-slate-200 bg-white px-4 shadow-sm transition hover:border-yellow-300 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100">
        {prefixo && (
          <span className="mr-2 text-sm font-bold text-slate-400">
            {prefixo}
          </span>
        )}

        <input
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={texto}
          onChange={(e) => tratarMudanca(e.target.value)}
          className="w-full bg-transparent py-3 text-sm font-semibold text-slate-900 outline-none"
        />

        {sufixo && (
          <span className="ml-2 text-sm font-bold text-slate-400">
            {sufixo}
          </span>
        )}
      </div>

      {ajuda && <p className="mt-1.5 text-xs text-slate-500">{ajuda}</p>}
    </label>
  );
}

function Chip({
  ativo,
  onClick,
  children,
}: {
  ativo: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl px-4 py-2.5 text-sm font-black transition ${
        ativo
          ? "bg-blue-600 text-white shadow-md shadow-blue-100"
          : "bg-yellow-100 text-blue-950 hover:bg-yellow-200"
      }`}
    >
      {children}
    </button>
  );
}

function CardMetodo({
  ativo,
  titulo,
  subtitulo,
  onClick,
}: {
  ativo: boolean;
  titulo: string;
  subtitulo: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border p-4 text-left transition ${
        ativo
          ? "border-yellow-300 bg-yellow-50 shadow-sm"
          : "border-slate-200 bg-white hover:border-yellow-200 hover:bg-slate-50"
      }`}
    >
      <p className={`text-sm font-black ${ativo ? "text-blue-800" : ""}`}>
        {titulo}
      </p>
      <p className="mt-1 text-xs text-slate-500">{subtitulo}</p>
    </button>
  );
}

function Linha({
  nome,
  valor,
  destaque,
}: {
  nome: string;
  valor: number;
  destaque?: "azul" | "verde" | "vermelho" | "amarelo" | "roxo";
}) {
  const cores = {
    azul: "border-blue-100 bg-blue-50 text-blue-800",
    verde: "border-green-100 bg-green-50 text-green-800",
    vermelho: "border-red-100 bg-red-50 text-red-700",
    amarelo: "border-yellow-100 bg-yellow-50 text-yellow-800",
    roxo: "border-violet-100 bg-violet-50 text-violet-800",
  };

  return (
    <div
      className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${
        destaque
          ? cores[destaque]
          : "border-slate-100 bg-slate-50 text-slate-900"
      }`}
    >
      <span className="text-sm font-medium">{nome}</span>
      <strong className="text-sm">{moeda(valor)}</strong>
    </div>
  );
}

function MiniInfo({
  label,
  valor,
  destaque,
}: {
  label: string;
  valor: string;
  destaque?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-3 ${
        destaque
          ? "border-yellow-300 bg-yellow-100"
          : "border-blue-100 bg-white/80"
      }`}
    >
      <p className="text-[11px] font-black uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-base font-black text-blue-950">{valor}</p>
    </div>
  );
}

function BlocoTitulo({
  titulo,
  subtitulo,
}: {
  titulo: string;
  subtitulo?: string;
}) {
  return (
    <div className="mb-4">
      <h2 className="text-lg font-black text-slate-900">{titulo}</h2>
      {subtitulo && <p className="mt-1 text-sm text-slate-500">{subtitulo}</p>}
    </div>
  );
}

function CardExplicativo() {
  const [aberto, setAberto] = useState(false);
  const [abaAtiva, setAbaAtiva] = useState<"funciona" | "serve">("funciona");

  return (
    <section className="mb-5 rounded-3xl border border-slate-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setAberto((atual) => !atual)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <div>
          <span className="inline-flex rounded-full bg-yellow-100 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-yellow-700">
            Guia rápido
          </span>

          <h2 className="mt-2 text-lg font-black text-slate-950">
            Entenda como usar a calculadora
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Clique para ver como funciona e para que serve.
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-lg font-black text-white">
          {aberto ? "−" : "+"}
        </div>
      </button>

      {aberto && (
        <div className="border-t border-slate-100 px-5 pb-5 pt-4">
          <div className="mb-4 flex w-fit rounded-2xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setAbaAtiva("funciona")}
              className={`rounded-xl px-4 py-2 text-sm font-black transition ${
                abaAtiva === "funciona"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Como funciona
            </button>

            <button
              type="button"
              onClick={() => setAbaAtiva("serve")}
              className={`rounded-xl px-4 py-2 text-sm font-black transition ${
                abaAtiva === "serve"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Para que serve
            </button>
          </div>

          <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-yellow-50 via-white to-blue-50 p-5">
            {abaAtiva === "funciona" ? (
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl bg-white/80 p-4 ring-1 ring-slate-100">
                  <p className="text-sm font-black text-blue-900">
                    1. Informe os custos
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    Preencha produto, embalagem, frete, comissão, imposto e
                    custos extras.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/80 p-4 ring-1 ring-slate-100">
                  <p className="text-sm font-black text-blue-900">
                    2. Escolha a estratégia
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    Calcule por margem, preço de venda ou lucro líquido desejado.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/80 p-4 ring-1 ring-slate-100">
                  <p className="text-sm font-black text-blue-900">
                    3. Analise o resultado
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    Veja preço sugerido, lucro, investimento e ROAS mínimo.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl bg-white/80 p-4 ring-1 ring-slate-100">
                  <p className="text-sm font-black text-blue-900">
                    Preço de venda seguro
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    Ajuda a vender cobrindo custos, taxas, impostos, anúncios e
                    lucro.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/80 p-4 ring-1 ring-slate-100">
                  <p className="text-sm font-black text-blue-900">
                    Limite de anúncios
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    Mostra quanto pode investir por venda e por mês.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/80 p-4 ring-1 ring-slate-100">
                  <p className="text-sm font-black text-blue-900">
                    Decisão de produto
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    Compara seu preço com os concorrentes e mostra o risco.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-4 rounded-2xl border border-yellow-200 bg-yellow-100/70 px-4 py-3">
              <p className="text-sm font-semibold text-yellow-900">
                Dica: o lucro líquido mostrado já considera o investimento em
                anúncios.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default function CalculadoraMercadoLivre() {
  const [tipoAnuncio, setTipoAnuncio] = useState<TipoAnuncio>("classico");
  const [tipoFiscal, setTipoFiscal] = useState<TipoFiscal>("CNPJ");
  const [metodo, setMetodo] = useState<MetodoCalculo>("margem");
  const [kitAtivo, setKitAtivo] = useState(false);
  const [taxasAbertas, setTaxasAbertas] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [recalculando, setRecalculando] = useState(false);
  const primeiraRenderizacao = useRef(true);

  const [form, setForm] = useState<FormState>({
    custoProduto: Number.NaN,
    custoEmbalagem: Number.NaN,
    custoFrete: Number.NaN,
    outrosCustos: Number.NaN,
    custoOperacionalMercadoLivre: Number.NaN,
    comissao: 12,
    imposto: Number.NaN,
    margemDesejada: Number.NaN,
    precoVenda: Number.NaN,
    lucroDesejado: Number.NaN,
    roas: Number.NaN,
    investimentoMensalDisponivel: Number.NaN,
    precoMercado: Number.NaN,
    vendasMes: Number.NaN,
    quantidadeKit: 1,
  });

  const resultado = useMemo(() => {
    return calcularMercadoLivre({
      ...form,
      metodo,
      tipoAnuncio,
      tipoFiscal,
      kitAtivo,
    });
  }, [form, metodo, tipoAnuncio, tipoFiscal, kitAtivo]);

  useEffect(() => {
    if (primeiraRenderizacao.current) {
      primeiraRenderizacao.current = false;
      return;
    }

    setRecalculando(true);
    const timer = setTimeout(() => setRecalculando(false), 300);
    return () => clearTimeout(timer);
  }, [form, metodo, tipoAnuncio, tipoFiscal, kitAtivo]);

  function alterar(campo: keyof FormState, valor: number) {
    setForm((atual) => ({
      ...atual,
      [campo]: valor,
    }));
  }

  function selecionarTipoAnuncio(tipo: TipoAnuncio) {
    setTipoAnuncio(tipo);

    setForm((atual) => ({
      ...atual,
      comissao: tipo === "classico" ? 12 : 17,
    }));
  }

  function copiarResumo() {
    const resumo = `
HE Calculator - Mercado Livre

Tipo de anúncio: ${tipoAnuncio === "classico" ? "Clássico" : "Premium"}
Perfil fiscal: ${tipoFiscal}
Método: ${
      metodo === "margem"
        ? "Margem"
        : metodo === "preco"
        ? "Preço de venda"
        : "Lucro desejado"
    }

Preço sugerido: ${moeda(resultado.preco)}
Lucro após anúncios: ${moeda(resultado.lucro)}
Margem real: ${numero(resultado.margemReal)}%

Investimento por venda: ${moeda(resultado.investimentoMaximoPorVenda)}
Investimento máximo mensal: ${moeda(resultado.investimentoMaximoMensal)}
ROAS mínimo: ${numero(resultado.roasMinimoEquilibrio, 2)}

Lucro mensal: ${moeda(resultado.lucroMensal)}
`.trim();

    navigator.clipboard.writeText(resumo);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1800);
  }

  const statusClasses: Record<string, string> = {
    competitivo: "bg-green-100 text-green-700",
    atenção: "bg-yellow-100 text-yellow-700",
    arriscado: "bg-red-100 text-red-700",
  };

  return (
    <div className="mx-auto max-w-6xl text-slate-900">
      <header className="mb-5 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-yellow-200 bg-gradient-to-r from-yellow-300 via-yellow-200 to-blue-500 px-5 py-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="inline-flex rounded-full bg-blue-600 px-3 py-1 text-[11px] font-black uppercase tracking-[0.22em] text-white shadow-sm">
                HE Calculator
              </span>

              <h1 className="mt-3 text-2xl font-black text-blue-950">
                Calculadora Mercado Livre
              </h1>

              <p className="mt-1 max-w-2xl text-sm font-medium text-blue-950/70">
                Painel compacto para calcular preço ideal, lucro, taxas,
                investimento em anúncios e competitividade.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
              <MiniInfo label="Marketplace" valor="Mercado Livre" destaque />
              <MiniInfo
                label="Anúncio"
                valor={tipoAnuncio === "classico" ? "Clássico" : "Premium"}
              />
              <MiniInfo label="Fiscal" valor={tipoFiscal} />
              <MiniInfo
                label="Método"
                valor={
                  metodo === "margem"
                    ? "Margem"
                    : metodo === "preco"
                    ? "Preço"
                    : "Lucro"
                }
              />
            </div>
          </div>
        </div>
      </header>

      <CardExplicativo />

      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-5">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <BlocoTitulo
              titulo="Configuração do anúncio"
              subtitulo="Escolha o tipo de anúncio e o perfil fiscal."
            />

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="mb-2 text-sm font-black text-slate-700">
                  Tipo de anúncio
                </p>

                <div className="flex flex-wrap gap-3">
                  <Chip
                    ativo={tipoAnuncio === "classico"}
                    onClick={() => selecionarTipoAnuncio("classico")}
                  >
                    Clássico
                  </Chip>

                  <Chip
                    ativo={tipoAnuncio === "premium"}
                    onClick={() => selecionarTipoAnuncio("premium")}
                  >
                    Premium
                  </Chip>
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-black text-slate-700">
                  Perfil fiscal
                </p>

                <div className="flex flex-wrap gap-3">
                  <Chip
                    ativo={tipoFiscal === "CPF"}
                    onClick={() => setTipoFiscal("CPF")}
                  >
                    CPF
                  </Chip>

                  <Chip
                    ativo={tipoFiscal === "CNPJ"}
                    onClick={() => setTipoFiscal("CNPJ")}
                  >
                    CNPJ
                  </Chip>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
              ⚠️ A comissão do Mercado Livre varia conforme categoria, tipo de
              anúncio e regras da plataforma. Ajuste manualmente.
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <BlocoTitulo
              titulo="Custos principais"
              subtitulo="Preencha todos os custos envolvidos na venda."
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Campo
                label="Custo de compra do produto"
                prefixo="R$"
                value={form.custoProduto}
                onChange={(v) => alterar("custoProduto", v)}
                icone="📦"
              />

              <Campo
                label="Custo da embalagem"
                prefixo="R$"
                value={form.custoEmbalagem}
                onChange={(v) => alterar("custoEmbalagem", v)}
                icone="🎁"
              />

              <Campo
                label="Custo de frete"
                prefixo="R$"
                value={form.custoFrete}
                onChange={(v) => alterar("custoFrete", v)}
                ajuda="Se você não paga frete, deixe em branco ou 0."
                icone="🚚"
              />

              <Campo
                label="Outros custos"
                prefixo="R$"
                value={form.outrosCustos}
                onChange={(v) => alterar("outrosCustos", v)}
                ajuda="Ex.: etiqueta, brinde, armazenamento, separação."
                icone="＋"
              />

              <Campo
                label="Custo extra Mercado Livre"
                prefixo="R$"
                value={form.custoOperacionalMercadoLivre}
                onChange={(v) => alterar("custoOperacionalMercadoLivre", v)}
                ajuda="Use quando houver custo por unidade ou valor do simulador."
                icone="🟡"
              />

              <Campo
                label="Comissão Mercado Livre"
                sufixo="%"
                value={form.comissao}
                onChange={(v) => alterar("comissao", v)}
                ajuda="Ajuste conforme categoria e tipo de anúncio."
                icone="%"
              />
            </div>

            <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3">
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={kitAtivo}
                  onChange={(e) => setKitAtivo(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                />

                <span className="text-sm font-semibold text-slate-800">
                  Este anúncio é um kit com múltiplos produtos?
                </span>
              </label>

              {kitAtivo && (
                <div className="mt-4">
                  <Campo
                    label="Quantidade de produtos no kit"
                    value={form.quantidadeKit}
                    onChange={(v) => alterar("quantidadeKit", v)}
                    ajuda="O custo do produto será multiplicado."
                    icone="#"
                  />
                </div>
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <BlocoTitulo
              titulo="Estratégia de cálculo"
              subtitulo="Escolha como deseja chegar ao preço final."
            />

            <div className="grid gap-3 sm:grid-cols-3">
              <CardMetodo
                ativo={metodo === "margem"}
                titulo="Margem de lucro"
                subtitulo="Defina o lucro em %"
                onClick={() => setMetodo("margem")}
              />

              <CardMetodo
                ativo={metodo === "preco"}
                titulo="Preço de venda"
                subtitulo="Defina o preço em R$"
                onClick={() => setMetodo("preco")}
              />

              <CardMetodo
                ativo={metodo === "lucro"}
                titulo="Lucro desejado"
                subtitulo="Defina o lucro em R$"
                onClick={() => setMetodo("lucro")}
              />
            </div>

            <div className="mt-4">
              {metodo === "margem" && (
                <Campo
                  label="Margem de lucro desejada"
                  sufixo="%"
                  value={form.margemDesejada}
                  onChange={(v) => alterar("margemDesejada", v)}
                  icone="↗"
                />
              )}

              {metodo === "preco" && (
                <Campo
                  label="Preço de venda desejado"
                  prefixo="R$"
                  value={form.precoVenda}
                  onChange={(v) => alterar("precoVenda", v)}
                  icone="$"
                />
              )}

              {metodo === "lucro" && (
                <Campo
                  label="Lucro líquido desejado"
                  prefixo="R$"
                  value={form.lucroDesejado}
                  onChange={(v) => alterar("lucroDesejado", v)}
                  icone="◎"
                />
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <BlocoTitulo
              titulo="Anúncios e operação"
              subtitulo="Use para saber quanto pode investir sem matar o lucro."
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Campo
                label="ROAS desejado"
                value={form.roas}
                onChange={(v) => alterar("roas", v)}
                ajuda="Ex.: ROAS 5 significa vender R$ 5 para cada R$ 1 investido."
                icone="📈"
              />

              <Campo
                label="Verba mensal para anúncios"
                prefixo="R$"
                value={form.investimentoMensalDisponivel}
                onChange={(v) => alterar("investimentoMensalDisponivel", v)}
                ajuda="Quanto tem disponível para anúncios no mês."
                icone="💰"
              />

              <Campo
                label="Vendas estimadas por mês"
                value={form.vendasMes}
                onChange={(v) => alterar("vendasMes", v)}
                icone="⇅"
              />

              <Campo
                label="Preço médio dos concorrentes"
                prefixo="R$"
                value={form.precoMercado}
                onChange={(v) => alterar("precoMercado", v)}
                ajuda="Por quanto produtos parecidos estão sendo vendidos."
                icone="◎"
              />
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <BlocoTitulo
              titulo="Fiscal"
              subtitulo="Informe o imposto estimado da operação."
            />

            <Campo
              label={`Imposto ${tipoFiscal}`}
              sufixo="%"
              value={form.imposto}
              onChange={(v) => alterar("imposto", v)}
              ajuda="Deixe manual, pois varia por regime, produto e operação."
              icone="%"
            />
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <BlocoTitulo
                titulo="Resultado"
                subtitulo="Preço, lucro e investimento."
              />

              {recalculando && (
                <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-black text-blue-700">
                  Recalculando...
                </span>
              )}
            </div>

            <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-white via-yellow-50 to-blue-50 p-5 text-center">
              <p className="text-[11px] font-black uppercase tracking-wide text-slate-500">
                Preço final sugerido
              </p>

              <p className="mt-2 text-4xl font-black tracking-tight text-blue-950">
                {moeda(resultado.preco)}
              </p>

              <span
                className={`mt-3 inline-flex rounded-full px-4 py-2 text-xs font-black ${
                  resultado.lucro >= 0
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                Lucro após anúncios: {moeda(resultado.lucro)} (
                {numero(resultado.margemReal)}%)
              </span>
            </div>

            <div className="mt-4 grid gap-3">
              <Linha nome="Custo do produto" valor={resultado.custoProdutoTotal} />
              <Linha nome="Custo da embalagem" valor={resultado.custoEmbalagem} />
              <Linha nome="Frete" valor={resultado.custoFrete} />
              <Linha nome="Outros custos" valor={resultado.outrosCustos} destaque="roxo" />

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setTaxasAbertas((atual) => !atual)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left transition hover:bg-slate-100"
                >
                  <span className="text-sm font-medium text-slate-900">
                    Taxas e custos Mercado Livre
                  </span>

                  <span className="flex items-center gap-3">
                    <strong className="text-sm">
                      {moeda(resultado.taxasMercadoLivre)}
                    </strong>
                    <span>{taxasAbertas ? "⌃" : "⌄"}</span>
                  </span>
                </button>

                {taxasAbertas && (
                  <div className="space-y-2 border-t border-slate-200 bg-white px-4 py-3">
                    <Linha
                      nome={`Comissão (${numero(form.comissao)}%)`}
                      valor={resultado.comissaoValor}
                    />
                    <Linha
                      nome="Custo extra ML"
                      valor={resultado.custoOperacionalMercadoLivre}
                    />
                  </div>
                )}
              </div>

              <Linha nome="Impostos" valor={resultado.impostoValor} destaque="vermelho" />

              <Linha
                nome={`Anúncios por venda (ROAS ${
                  Number.isFinite(form.roas) ? form.roas : "-"
                })`}
                valor={resultado.investimentoAnunciosPorVenda}
                destaque="azul"
              />

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-sm font-black text-slate-800">
                  Total de custos
                </span>
                <strong className="text-sm">{moeda(resultado.totalCustos)}</strong>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-base font-black text-slate-950">
                  Lucro líquido após anúncios
                </span>
                <strong
                  className={`text-xl ${
                    resultado.lucro >= 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {moeda(resultado.lucro)}
                </strong>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <BlocoTitulo
              titulo="Quanto pode investir?"
              subtitulo="Limite de anúncios baseado no ROAS informado."
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <Linha
                nome="Investimento por venda"
                valor={resultado.investimentoMaximoPorVenda}
                destaque="azul"
              />

              <Linha
                nome="Investimento máximo mensal"
                valor={resultado.investimentoMaximoMensal}
                destaque="azul"
              />

              <Linha
                nome="Lucro antes dos anúncios"
                valor={resultado.lucroAntesAds}
                destaque="verde"
              />

              <div className="rounded-2xl border border-yellow-100 bg-yellow-50 px-4 py-3 text-yellow-800">
                <span className="text-sm font-medium">ROAS mínimo</span>
                <strong className="mt-1 block text-lg">
                  {numero(resultado.roasMinimoEquilibrio, 2)}
                </strong>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-700">
                Com a verba mensal informada, você conseguiria gerar aproximadamente:
              </p>

              <p className="mt-1 text-2xl font-black text-blue-700">
                {numero(resultado.vendasPossiveisComInvestimento, 1)} vendas
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <BlocoTitulo
                titulo="Competitividade"
                subtitulo="Comparação com o preço dos concorrentes."
              />

              <span
                className={`rounded-full px-3 py-1 text-xs font-black capitalize ${
                  statusClasses[resultado.statusCompetitividade]
                }`}
              >
                {resultado.statusCompetitividade}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <MiniInfo label="Seu preço" valor={moeda(resultado.preco)} />
              <MiniInfo label="Preço concorrentes" valor={moeda(form.precoMercado)} />
            </div>

            <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-4">
              {resultado.diferencaMercado > 0 ? (
                <p className="text-sm text-red-600">
                  Seu preço está {numero(resultado.percentualAcimaMercado)}%
                  acima dos concorrentes.
                </p>
              ) : (
                <p className="text-sm text-green-600">
                  Seu preço está competitivo em relação aos concorrentes.
                </p>
              )}

              <p className="mt-3 text-sm font-semibold text-slate-700">
                Se vender no preço médio dos concorrentes, seu lucro seria:
              </p>

              <p
                className={`mt-1 text-2xl font-black ${
                  resultado.lucroIgualMercado >= 0
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {moeda(resultado.lucroIgualMercado)}
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <BlocoTitulo
              titulo="Pontos de referência"
              subtitulo="Preços mínimos para tomada de decisão."
            />

            <div className="grid gap-3">
              <Linha
                nome="Preço mínimo sem lucro"
                valor={resultado.precoMinimoSemLucro}
                destaque="amarelo"
              />

              <Linha
                nome="Preço mínimo com lucro desejado"
                valor={resultado.precoMinimoComLucroDesejado}
                destaque="verde"
              />

              <div className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">
                    Percentual total sobre venda
                  </span>
                  <strong className="text-sm text-slate-900">
                    {numero(resultado.percentualTotalSobreVenda)}%
                  </strong>
                </div>

                <div className="mt-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">
                    Margem de contribuição
                  </span>
                  <strong className="text-sm text-slate-900">
                    {numero(resultado.margemContribuicaoPercentual)}%
                  </strong>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <BlocoTitulo
              titulo="Projeção mensal"
              subtitulo="Simulação com base nas vendas estimadas."
            />

            <div className="mb-4">
              <span className="inline-flex rounded-full bg-blue-600 px-4 py-2 text-xs font-black text-white">
                {Number.isFinite(form.vendasMes) ? form.vendasMes : 0} vendas/mês
              </span>
            </div>

            <div className="grid gap-3">
              <Linha nome="Receita bruta" valor={resultado.receitaBrutaMensal} destaque="azul" />
              <Linha nome="Custos totais" valor={resultado.custosMensais} destaque="vermelho" />
              <Linha nome="Investimento em anúncios" valor={resultado.investimentoMaximoMensal} destaque="azul" />
              <Linha nome="Lucro líquido mensal" valor={resultado.lucroMensal} destaque="verde" />
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 text-center shadow-sm">
            <BlocoTitulo
              titulo="Compartilhar resultado"
              subtitulo="Copie o cálculo formatado para WhatsApp ou anotação."
            />

            <button
              type="button"
              onClick={copiarResumo}
              className="rounded-2xl bg-blue-600 px-6 py-3 text-sm font-black text-white shadow-md shadow-blue-100 transition hover:bg-blue-700 active:scale-[0.98]"
            >
              {copiado ? "Resumo copiado!" : "Copiar resumo completo"}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}