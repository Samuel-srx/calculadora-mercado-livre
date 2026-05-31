export type TipoAnuncio = "classico" | "premium";
export type MetodoCalculo = "margem" | "preco" | "lucro";
export type TipoFiscal = "CPF" | "CNPJ";

export type CalculoMercadoLivreParams = {
  metodo: MetodoCalculo;
  tipoAnuncio: TipoAnuncio;
  tipoFiscal?: TipoFiscal;

  custoProduto: number;
  custoEmbalagem: number;
  custoFrete: number;
  outrosCustos?: number;
  custoOperacionalMercadoLivre?: number;

  comissao: number;
  imposto: number;

  margemDesejada: number;
  precoVenda: number;
  lucroDesejado: number;

  roas: number;
  investimentoMensalDisponivel?: number;
  precoMercado: number;
  vendasMes: number;

  kitAtivo: boolean;
  quantidadeKit: number;
};

type StatusCompetitividade = "competitivo" | "atenção" | "arriscado";

function valorSeguro(valor: number | undefined | null, fallback = 0) {
  return Number.isFinite(valor) ? Number(valor) : fallback;
}

function percentualSeguro(valor: number | undefined | null) {
  const seguro = valorSeguro(valor);
  if (seguro < 0) return 0;
  return seguro / 100;
}

function dividirSeguro(valor: number, divisor: number) {
  if (!Number.isFinite(valor) || !Number.isFinite(divisor) || divisor <= 0) {
    return 0;
  }

  return valor / divisor;
}

function arredondar(valor: number, casas = 2) {
  if (!Number.isFinite(valor)) return 0;

  const fator = 10 ** casas;
  return Math.round((valor + Number.EPSILON) * fator) / fator;
}

function calcularQuantidadeKit(kitAtivo: boolean, quantidadeKit: number) {
  if (!kitAtivo) return 1;

  const quantidade = Math.floor(valorSeguro(quantidadeKit, 1));
  return quantidade > 1 ? quantidade : 1;
}

function calcularPrecoPorMargem(params: {
  custoBase: number;
  comissaoPercentual: number;
  impostoPercentual: number;
  percentualAds: number;
  margemDesejada: number;
}) {
  const percentualTotal =
    params.comissaoPercentual +
    params.impostoPercentual +
    params.percentualAds +
    params.margemDesejada;

  const divisor = 1 - percentualTotal;

  if (divisor <= 0) return 0;

  return params.custoBase / divisor;
}

function calcularPrecoPorLucro(params: {
  custoBase: number;
  comissaoPercentual: number;
  impostoPercentual: number;
  percentualAds: number;
  lucroDesejado: number;
}) {
  const percentualTotal =
    params.comissaoPercentual + params.impostoPercentual + params.percentualAds;

  const divisor = 1 - percentualTotal;

  if (divisor <= 0) return 0;

  return (params.custoBase + params.lucroDesejado) / divisor;
}

function calcularStatusCompetitividade(percentualAcimaMercado: number) {
  let status: StatusCompetitividade = "competitivo";

  if (percentualAcimaMercado > 10) {
    status = "atenção";
  }

  if (percentualAcimaMercado > 21) {
    status = "arriscado";
  }

  return status;
}

function calcularResultadoPorPreco(params: {
  preco: number;
  custoBase: number;
  comissaoPercentual: number;
  impostoPercentual: number;
  roas: number;
}) {
  const comissaoValor = params.preco * params.comissaoPercentual;
  const impostoValor = params.preco * params.impostoPercentual;

  const investimentoAnunciosPorVenda =
    params.roas > 0 ? dividirSeguro(params.preco, params.roas) : 0;

  const totalCustos =
    params.custoBase +
    comissaoValor +
    impostoValor +
    investimentoAnunciosPorVenda;

  const lucro = params.preco - totalCustos;
  const margemReal = params.preco > 0 ? (lucro / params.preco) * 100 : 0;

  const lucroAntesAds =
    params.preco - (params.custoBase + comissaoValor + impostoValor);

  const roasMinimoEquilibrio =
    params.preco > 0 && lucroAntesAds > 0
      ? params.preco / lucroAntesAds
      : 0;

  return {
    comissaoValor,
    impostoValor,
    investimentoAnunciosPorVenda,
    totalCustos,
    lucro,
    margemReal,
    lucroAntesAds,
    roasMinimoEquilibrio,
  };
}

export function calcularMercadoLivre(p: CalculoMercadoLivreParams) {
  const tipoAnuncio = p.tipoAnuncio;
  const tipoFiscal = p.tipoFiscal ?? "CNPJ";

  const custoProdutoUnitario = valorSeguro(p.custoProduto);
  const custoEmbalagem = valorSeguro(p.custoEmbalagem);
  const custoFrete = valorSeguro(p.custoFrete);
  const outrosCustos = valorSeguro(p.outrosCustos);
  const custoOperacionalMercadoLivre = valorSeguro(
    p.custoOperacionalMercadoLivre
  );

  const quantidadeKit = calcularQuantidadeKit(p.kitAtivo, p.quantidadeKit);
  const custoProdutoTotal = custoProdutoUnitario * quantidadeKit;

  const custoBase =
    custoProdutoTotal +
    custoEmbalagem +
    custoFrete +
    outrosCustos +
    custoOperacionalMercadoLivre;

  const comissaoPercentual = percentualSeguro(p.comissao);
  const impostoPercentual = percentualSeguro(p.imposto);
  const margemDesejada = percentualSeguro(p.margemDesejada);

  const roasSeguro = valorSeguro(p.roas);
  const percentualAds = roasSeguro > 0 ? 1 / roasSeguro : 0;

  const lucroDesejado = valorSeguro(p.lucroDesejado);
  const precoVendaInformado = valorSeguro(p.precoVenda);

  let preco = 0;

  if (p.metodo === "preco") {
    preco = precoVendaInformado;
  }

  if (p.metodo === "margem") {
    preco = calcularPrecoPorMargem({
      custoBase,
      comissaoPercentual,
      impostoPercentual,
      percentualAds,
      margemDesejada,
    });
  }

  if (p.metodo === "lucro") {
    preco = calcularPrecoPorLucro({
      custoBase,
      comissaoPercentual,
      impostoPercentual,
      percentualAds,
      lucroDesejado,
    });
  }

  if (!Number.isFinite(preco) || preco < 0) {
    preco = 0;
  }

  const resultadoVenda = calcularResultadoPorPreco({
    preco,
    custoBase,
    comissaoPercentual,
    impostoPercentual,
    roas: roasSeguro,
  });

  const vendasMes = valorSeguro(p.vendasMes);

  const receitaBrutaMensal = preco * vendasMes;
  const custosMensais = resultadoVenda.totalCustos * vendasMes;
  const lucroMensal = resultadoVenda.lucro * vendasMes;

  const investimentoMensalDisponivel = valorSeguro(
    p.investimentoMensalDisponivel
  );

  const investimentoMaximoPorVenda =
    roasSeguro > 0 ? resultadoVenda.investimentoAnunciosPorVenda : 0;

  const investimentoMaximoMensal = investimentoMaximoPorVenda * vendasMes;

  const saldoInvestimentoMensal =
    investimentoMensalDisponivel > 0
      ? investimentoMensalDisponivel - investimentoMaximoMensal
      : 0;

  const vendasPossiveisComInvestimento =
    investimentoMensalDisponivel > 0 && investimentoMaximoPorVenda > 0
      ? investimentoMensalDisponivel / investimentoMaximoPorVenda
      : 0;

  const precoMercado = valorSeguro(p.precoMercado);

  const resultadoMercado = calcularResultadoPorPreco({
    preco: precoMercado,
    custoBase,
    comissaoPercentual,
    impostoPercentual,
    roas: roasSeguro,
  });

  const diferencaMercado = precoMercado > 0 ? preco - precoMercado : 0;

  const percentualAcimaMercado =
    precoMercado > 0 ? (diferencaMercado / precoMercado) * 100 : 0;

  const statusCompetitividade =
    calcularStatusCompetitividade(percentualAcimaMercado);

  const lucroIgualMercado = precoMercado > 0 ? resultadoMercado.lucro : 0;

  const precoMinimoSemLucro = calcularPrecoPorLucro({
    custoBase,
    comissaoPercentual,
    impostoPercentual,
    percentualAds,
    lucroDesejado: 0,
  });

  const precoMinimoComLucroDesejado = calcularPrecoPorLucro({
    custoBase,
    comissaoPercentual,
    impostoPercentual,
    percentualAds,
    lucroDesejado,
  });

  const percentualTotalSobreVenda =
    comissaoPercentual + impostoPercentual + percentualAds;

  const margemContribuicaoPercentual = 1 - percentualTotalSobreVenda;

  return {
    preco: arredondar(preco),
    lucro: arredondar(resultadoVenda.lucro),
    margemReal: arredondar(resultadoVenda.margemReal, 4),

    tipoAnuncio,
    tipoFiscal,

    custoProdutoUnitario: arredondar(custoProdutoUnitario),
    custoProdutoTotal: arredondar(custoProdutoTotal),
    quantidadeKit,
    custoEmbalagem: arredondar(custoEmbalagem),
    custoFrete: arredondar(custoFrete),
    outrosCustos: arredondar(outrosCustos),
    custoOperacionalMercadoLivre: arredondar(custoOperacionalMercadoLivre),
    custoBase: arredondar(custoBase),

    comissaoPercentual: arredondar(comissaoPercentual * 100, 4),
    impostoPercentual: arredondar(impostoPercentual * 100, 4),
    percentualAds: arredondar(percentualAds * 100, 4),
    percentualTotalSobreVenda: arredondar(percentualTotalSobreVenda * 100, 4),
    margemContribuicaoPercentual: arredondar(
      margemContribuicaoPercentual * 100,
      4
    ),

    comissaoValor: arredondar(resultadoVenda.comissaoValor),
    impostoValor: arredondar(resultadoVenda.impostoValor),

    taxaFixaMercadoLivre: arredondar(custoOperacionalMercadoLivre),
    taxasMercadoLivre: arredondar(
      resultadoVenda.comissaoValor + custoOperacionalMercadoLivre
    ),

    ads: arredondar(resultadoVenda.investimentoAnunciosPorVenda),
    investimentoAnunciosPorVenda: arredondar(
      resultadoVenda.investimentoAnunciosPorVenda
    ),
    investimentoMaximoPorVenda: arredondar(investimentoMaximoPorVenda),
    investimentoMaximoMensal: arredondar(investimentoMaximoMensal),
    investimentoMensalDisponivel: arredondar(investimentoMensalDisponivel),
    saldoInvestimentoMensal: arredondar(saldoInvestimentoMensal),
    vendasPossiveisComInvestimento: arredondar(
      vendasPossiveisComInvestimento,
      2
    ),
    roasMinimoEquilibrio: arredondar(resultadoVenda.roasMinimoEquilibrio, 2),
    lucroAntesAds: arredondar(resultadoVenda.lucroAntesAds),

    totalCustos: arredondar(resultadoVenda.totalCustos),
    receitaBrutaMensal: arredondar(receitaBrutaMensal),
    custosMensais: arredondar(custosMensais),
    lucroMensal: arredondar(lucroMensal),

    diferencaMercado: arredondar(diferencaMercado),
    percentualAcimaMercado: arredondar(percentualAcimaMercado, 4),
    statusCompetitividade,
    lucroIgualMercado: arredondar(lucroIgualMercado),

    precoMinimoSemLucro: arredondar(precoMinimoSemLucro),
    precoMinimoComLucroDesejado: arredondar(precoMinimoComLucroDesejado),
  };
}