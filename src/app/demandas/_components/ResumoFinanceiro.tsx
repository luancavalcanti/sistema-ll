import React, { useState } from "react";
import { Box, Typography, Paper, CircularProgress, List, ListItem, Divider, alpha, IconButton, TextField, InputAdornment, Chip } from "@mui/material";
import { Edit as EditIcon, Check as CheckIcon } from "@mui/icons-material";

interface ResumoFinanceiroProps {
  loadingFinanceiro: boolean;
  movimentosDemanda: any[];
  totalDespesas: number;
  valorTotalDemanda?: number;
  valorTotalFaturado: number;
  saldoDemanda: number;
  valorApoio?: number;
  valorGestao?: number;
  ultimaDataAtualizacao?: string | null;
  contasEmAberto?: any[];
  totalBoletosEmAberto?: number;
}

const formatarMoeda = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const formatarNegativo = (valor: number) =>
  formatarMoeda(valor > 0 ? -valor : valor === 0 ? 0 : valor);

const isTextoGerenciamento = (texto?: string | null) => {
  if (!texto) return false;
  const normalizado = texto
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return (
    normalizado.includes("gerenciamento") ||
    normalizado.includes("gereciamento") ||
    /\bgr\b/.test(normalizado)
  );
};

interface LinhaPercentualEditavelProps {
  label: string;
  percentual: string;
  editando: boolean;
  valorCalculado: number;
  onChangePercentual: (val: string) => void;
  onToggleEditar: () => void;
}

function LinhaPercentualEditavel({
  label,
  percentual,
  editando,
  valorCalculado,
  onChangePercentual,
  onToggleEditar,
}: LinhaPercentualEditavelProps) {
  return (
    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap" }}>
        {editando ? (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {label}:
            </Typography>
            <TextField
              size="small"
              variant="standard"
              value={percentual}
              onChange={(e) => onChangePercentual(e.target.value.replace(/[^0-9.,]/g, ""))}
              onKeyDown={(e) => {
                if (e.key === "Enter") onToggleEditar();
              }}
              autoFocus
              sx={{ width: 78 }}
              InputProps={{
                endAdornment: <InputAdornment position="end">%</InputAdornment>,
                sx: { fontSize: "0.85rem", fontWeight: 700 },
              }}
            />
          </Box>
        ) : (
          <Typography variant="body2" color="text.secondary">
            {label} ({percentual || "0"}%)
          </Typography>
        )}
        <IconButton
          size="small"
          onClick={onToggleEditar}
          sx={{ p: 0.25 }}
          title={editando ? `Confirmar percentual de ${label}` : `Editar percentual de ${label}`}
        >
          {editando ? <CheckIcon fontSize="small" color="success" /> : <EditIcon sx={{ fontSize: 14 }} />}
        </IconButton>
      </Box>

      <Typography variant="body2" color="error.main" fontWeight={600} sx={{ whiteSpace: "nowrap" }}>
        {formatarNegativo(valorCalculado)}
      </Typography>
    </Box>
  );
}

export default function ResumoFinanceiro({
  loadingFinanceiro,
  movimentosDemanda,
  totalDespesas,
  valorTotalDemanda = 0,
  valorTotalFaturado,
  valorApoio = 0,
  valorGestao = 0,
  ultimaDataAtualizacao,
  contasEmAberto = [],
}: ResumoFinanceiroProps) {
  const [percentualTributos, setPercentualTributos] = useState<string>("10");
  const [editandoTributos, setEditandoTributos] = useState(false);

  const [percentualAdm, setPercentualAdm] = useState<string>("25");
  const [editandoAdm, setEditandoAdm] = useState(false);

  // Separação das despesas: Gerenciamento/GR, Apoio, Gestão e Demais Despesas
  const gerenciamentoMovimentos = movimentosDemanda
    .filter((m) => Number(m.valor) < 0 && (isTextoGerenciamento(m.observacao) || isTextoGerenciamento(m.descricao)))
    .reduce((acc, m) => acc + Math.abs(Number(m.valor || 0)), 0);

  const gerenciamentoContas = contasEmAberto
    .filter((c) => isTextoGerenciamento(c.observacao) || isTextoGerenciamento(c.fornecedor))
    .reduce((acc, c) => acc + Math.abs(Number(c.valor || 0)), 0);

  const valorGerenciamento = gerenciamentoMovimentos + gerenciamentoContas;
  const despesasAbs = Math.abs(Number(totalDespesas || 0));
  const valorApoioNum = Number(valorApoio || 0);
  const valorGestaoNum = Number(valorGestao || 0);
  const demaisDespesas = despesasAbs - valorGerenciamento - valorApoioNum - valorGestaoNum;

  // Cálculo de Custo ADM + Tributos sobre o Valor Total da Obra
  const percentualTributosNum = Number(percentualTributos.replace(",", ".")) || 0;
  const percentualAdmNum = Number(percentualAdm.replace(",", ".")) || 0;
  const percentualTotalAdmTributos = percentualTributosNum + percentualAdmNum;

  const basePercentual = valorTotalFaturado > 0 ? valorTotalFaturado : Number(valorTotalDemanda || 0);
  const formatarPercentual = (valor: number) => {
    const pct = basePercentual > 0 ? (valor / basePercentual) * 100 : 0;
    return `${pct.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
  };

  const totalTributos = Number(valorTotalDemanda || 0) * (percentualTributosNum / 100);
  const totalCustoAdm = Number(valorTotalDemanda || 0) * (percentualAdmNum / 100);
  const totalAdmTributos = totalTributos + totalCustoAdm;

  // Resultados finais: Obra (sem Apoio, Gestão e Gerenciamento) e Geral (englobando tudo)
  const resultadoApenasObra = valorTotalFaturado - demaisDespesas - totalAdmTributos;
  const percentualResultadoApenasObra = valorTotalFaturado > 0 ? (resultadoApenasObra / valorTotalFaturado) * 100 : 0;
  const isResultadoApenasObraPositivo = resultadoApenasObra >= 0;

  const resultadoGeral = valorTotalFaturado - despesasAbs - totalAdmTributos;
  const percentualResultadoGeral = valorTotalFaturado > 0 ? (resultadoGeral / valorTotalFaturado) * 100 : 0;
  const isResultadoGeralPositivo = resultadoGeral >= 0;

  const blocosResultado = [
    {
      titulo: "Resultado da Obra",
      subtitulo: "Sem Apoio, Gestão e Gerenciamento",
      valor: resultadoApenasObra,
      percentual: percentualResultadoApenasObra,
      positivo: isResultadoApenasObraPositivo,
      destaque: false,
    },
    {
      titulo: "Resultado Geral",
      subtitulo: "Englobando todas as despesas",
      valor: resultadoGeral,
      percentual: percentualResultadoGeral,
      positivo: isResultadoGeralPositivo,
      destaque: true,
    },
  ];

  return (
    <Box sx={{ mt: 5, display: "flex", flexDirection: "column", gap: 2 }}>
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 700, color: "primary.main" }}>
          Resumo Financeiro
        </Typography>
        {ultimaDataAtualizacao && (
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
            Dados atualizados conforme último movimento importado (<strong>{ultimaDataAtualizacao.split("-").reverse().join("/")}</strong>).<br/>
            <span style={{ fontStyle: "italic", fontSize: "0.7rem" }}>*Podem haver mais saídas que ainda não foram processadas em futuros movimentos.</span>
          </Typography>
        )}
      </Box>

      {loadingFinanceiro ? (
        <CircularProgress sx={{ display: "block", mx: "auto", my: 3 }} />
      ) : movimentosDemanda.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: "center", border: "1px dashed #ccc", bgcolor: "transparent", borderRadius: 3 }}>
          <Typography color="text.secondary">Nenhuma movimentação financeira vinculada a esta demanda até o momento.</Typography>
        </Paper>
      ) : (
        <>
          <Paper
            elevation={0}
            sx={{
              borderRadius: 3,
              border: "1px solid",
              borderColor: "divider",
              overflow: "hidden",
            }}
          >
            {/* Cabeçalho do Demonstrativo */}
            <Box
              sx={{
                px: 3,
                py: 1.5,
                bgcolor: "action.hover",
                borderBottom: "1px solid",
                borderColor: "divider",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1,
              }}
            >
              <Typography variant="subtitle2" fontWeight={700} textTransform="uppercase" color="text.secondary">
                Demonstrativo de Resultado
              </Typography>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                Valor da Obra: <strong>{formatarMoeda(Number(valorTotalDemanda || 0))}</strong>
              </Typography>
            </Box>

            {/* 1. Total Faturado */}
            <Box sx={{ px: 3, py: 2, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2 }}>
              <Box>
                <Typography variant="subtitle1" fontWeight={700}>
                  1. Total Faturado
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Soma das notas fiscais emitidas na demanda
                </Typography>
              </Box>
              <Typography variant="h6" color="primary.main" fontWeight={700} sx={{ whiteSpace: "nowrap" }}>
                {formatarMoeda(valorTotalFaturado)}
              </Typography>
            </Box>

            <Divider />

            {/* 2. Total de Despesas com detalhamento */}
            <Box sx={{ px: 3, py: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2 }}>
                <Typography variant="subtitle1" fontWeight={700}>
                  2. Total de Despesas ({formatarPercentual(despesasAbs)})
                </Typography>
                <Typography variant="h6" color="error.main" fontWeight={700} sx={{ whiteSpace: "nowrap" }}>
                  {formatarNegativo(despesasAbs)}
                </Typography>
              </Box>

              <Box
                sx={{
                  ml: 1,
                  pl: 2,
                  borderLeft: "2px solid",
                  borderColor: "divider",
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                }}
              >
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2 }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Gerenciamento ({formatarPercentual(valorGerenciamento)})
                    </Typography>
                    <Typography variant="caption" color="text.disabled">
                      Movimentos com &quot;Gerenciamento&quot; ou &quot;GR&quot;
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="error.main" fontWeight={600} sx={{ whiteSpace: "nowrap" }}>
                    {formatarNegativo(valorGerenciamento)}
                  </Typography>
                </Box>

                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Valor Apoio ({formatarPercentual(valorApoioNum)})
                  </Typography>
                  <Typography variant="body2" color="error.main" fontWeight={600} sx={{ whiteSpace: "nowrap" }}>
                    {formatarNegativo(valorApoioNum)}
                  </Typography>
                </Box>

                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Valor Gestão ({formatarPercentual(valorGestaoNum)})
                  </Typography>
                  <Typography variant="body2" color="error.main" fontWeight={600} sx={{ whiteSpace: "nowrap" }}>
                    {formatarNegativo(valorGestaoNum)}
                  </Typography>
                </Box>

                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2 }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Demais Despesas ({formatarPercentual(demaisDespesas)})
                    </Typography>
                    <Typography variant="caption" color="text.disabled">
                      Total de despesas subtraído dos valores acima
                    </Typography>
                  </Box>
                  <Typography
                    variant="body2"
                    color={demaisDespesas < 0 ? "success.main" : "error.main"}
                    fontWeight={600}
                    sx={{ whiteSpace: "nowrap" }}
                  >
                    {demaisDespesas === 0
                      ? formatarMoeda(0)
                      : demaisDespesas > 0
                        ? formatarMoeda(-demaisDespesas)
                        : formatarMoeda(Math.abs(demaisDespesas))}
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Divider />

            {/* 3. Custo ADM + Tributos */}
            <Box sx={{ px: 3, py: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2 }}>
                <Typography variant="subtitle1" fontWeight={700}>
                  3. Custo ADM + Tributos ({percentualTotalAdmTributos.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%)
                </Typography>
                <Typography variant="h6" color="error.main" fontWeight={700} sx={{ whiteSpace: "nowrap" }}>
                  {formatarNegativo(totalAdmTributos)}
                </Typography>
              </Box>

              <Box
                sx={{
                  ml: 1,
                  pl: 2,
                  borderLeft: "2px solid",
                  borderColor: "divider",
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                }}
              >
                <LinhaPercentualEditavel
                  label="Tributos"
                  percentual={percentualTributos}
                  editando={editandoTributos}
                  valorCalculado={totalTributos}
                  onChangePercentual={setPercentualTributos}
                  onToggleEditar={() => setEditandoTributos((prev) => !prev)}
                />

                <LinhaPercentualEditavel
                  label="Custo ADM"
                  percentual={percentualAdm}
                  editando={editandoAdm}
                  valorCalculado={totalCustoAdm}
                  onChangePercentual={setPercentualAdm}
                  onToggleEditar={() => setEditandoAdm((prev) => !prev)}
                />
              </Box>
            </Box>

            <Divider />

            {/* 4. Resultado */}
            <Box sx={{ px: 3, py: 2.5, display: "flex", flexDirection: "column", gap: 2 }}>
              <Typography variant="subtitle1" fontWeight={800}>
                4. Resultado
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2,
                }}
              >
                {blocosResultado.map((bloco) => {
                  const corStatus = bloco.positivo ? "success" : "error";
                  const corHex = bloco.positivo ? "#4caf50" : "#f44336";

                  return (
                    <Box
                      key={bloco.titulo}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: alpha(corHex, bloco.destaque ? 0.12 : 0.08),
                        border: bloco.destaque ? "2px solid" : "1px solid",
                        borderColor: bloco.destaque ? `${corStatus}.main` : alpha(corHex, 0.35),
                        borderLeft: bloco.destaque ? undefined : `4px solid ${corHex}`,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 1.5,
                      }}
                    >
                      <Box>
                        <Typography variant="subtitle2" fontWeight={800}>
                          {bloco.titulo}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {bloco.subtitulo}
                        </Typography>
                      </Box>

                      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
                        <Typography
                          variant="h5"
                          color={`${corStatus}.main`}
                          fontWeight={800}
                          sx={{ whiteSpace: "nowrap" }}
                        >
                          {formatarMoeda(bloco.valor)}
                        </Typography>
                        <Chip
                          label={`${bloco.percentual.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}% do faturado`}
                          size="small"
                          color={corStatus}
                          variant="outlined"
                          sx={{ fontWeight: 700 }}
                        />
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          </Paper>

          {contasEmAberto.length > 0 && (
            <>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, color: "warning.main", mt: 2 }}>
                Valores Pendentes (Contas a Pagar)
              </Typography>
              <Paper sx={{ borderRadius: 3, overflow: "hidden", border: "1px solid #ff9800", mb: 2 }}>
                <List disablePadding>
                  {contasEmAberto.map((conta, index) => {
                    const dataFormatada = conta.data_vencimento ? conta.data_vencimento.split("-").reverse().join("/") : "";
                    return (
                      <React.Fragment key={conta.id}>
                        <ListItem sx={{ py: 2, px: 3, display: "flex", flexWrap: "wrap", gap: 2, "&:hover": { bgcolor: alpha("#ff9800", 0.14) }, bgcolor: alpha("#ff9800", 0.08) }}>
                          <Box sx={{ flex: 1, minWidth: "200px" }}>
                            <Typography variant="subtitle2" fontWeight="600">{conta.fornecedor}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              Vencimento: {dataFormatada} {conta.observacao ? `• ${conta.observacao}` : ""}
                            </Typography>
                          </Box>
                          <Box sx={{ textAlign: "right", minWidth: "120px" }}>
                            <Typography variant="body2" fontWeight="600" color="error.main">
                              - {Number(conta.valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                            </Typography>
                            <Typography variant="caption" color="warning.main" display="block">
                              Aguardando Baixa
                            </Typography>
                          </Box>
                        </ListItem>
                        {index < contasEmAberto.length - 1 && <Divider />}
                      </React.Fragment>
                    );
                  })}
                </List>
              </Paper>
            </>
          )}

          {movimentosDemanda.length > 0 && (
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: "text.primary", mt: contasEmAberto.length > 0 ? 0 : 2 }}>
              Movimentações Financeiras
            </Typography>
          )}
          <Paper sx={{ borderRadius: 3, overflow: "hidden", border: "1px solid", borderColor: "divider" }}>
            <List disablePadding>
              {movimentosDemanda.map((mov, index) => {
                const tituloCard = mov.observacao === "" || !mov.observacao ? mov.descricao : mov.observacao;
                const dataFormatada = mov.data ? mov.data.split("-").reverse().join("/") : "";

                return (
                  <React.Fragment key={mov.id}>
                    <ListItem sx={{ py: 2, px: 3, display: "flex", flexWrap: "wrap", gap: 2, "&:hover": { bgcolor: "action.hover" } }}>
                      <Box sx={{ flex: 1, minWidth: "200px" }}>
                        <Typography variant="subtitle2" fontWeight="600">{tituloCard}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {dataFormatada} • {mov.banco} {mov.favorecido ? `• Fav: ${mov.favorecido}` : ""}
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: "right", minWidth: "120px" }}>
                        <Typography variant="body2" fontWeight="600" color={mov.valor < 0 ? "error.main" : "success.main"}>
                          {Number(mov.valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                        </Typography>
                      </Box>
                    </ListItem>
                    {index < movimentosDemanda.length - 1 && <Divider />}
                  </React.Fragment>
                );
              })}
            </List>
          </Paper>
        </>
      )}
    </Box>
  );
}