import React, { useState } from "react";
import { Box, Typography, Paper, CircularProgress, List, ListItem, Divider, alpha, IconButton, TextField, InputAdornment } from "@mui/material";
import { Edit as EditIcon, Check as CheckIcon } from "@mui/icons-material";

interface ResumoFinanceiroProps {
  loadingFinanceiro: boolean;
  movimentosDemanda: any[];
  totalDespesas: number;
  valorTotalDemanda?: number;
  valorTotalFaturado: number;
  saldoDemanda: number;
  ultimaDataAtualizacao?: string | null;
  contasEmAberto?: any[];
  totalBoletosEmAberto?: number;
}

export default function ResumoFinanceiro({ loadingFinanceiro, movimentosDemanda, totalDespesas, valorTotalDemanda = 0, valorTotalFaturado, saldoDemanda, ultimaDataAtualizacao, contasEmAberto = [], totalBoletosEmAberto = 0 }: ResumoFinanceiroProps) {
  const [percentualAdm, setPercentualAdm] = useState<string>("25,74");
  const [editandoAdm, setEditandoAdm] = useState(false);

  const percentualAdmNum = Number(percentualAdm.replace(",", ".")) || 0;
  const despesasAbs = Math.abs(Number(totalDespesas || 0));
  const totalTributos = Number(valorTotalDemanda || 0) * 0.1;
  const totalCustoAdm = Number(valorTotalDemanda || 0) * (percentualAdmNum / 100);
  const resultadoObra = valorTotalFaturado - despesasAbs - totalTributos - totalCustoAdm;
  const percentualResultado = valorTotalFaturado > 0 ? (resultadoObra / valorTotalFaturado) * 100 : 0;
  const isResultadoPositivo = resultadoObra >= 0;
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
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
            <Paper sx={{ p: 2, flex: 1, minWidth: "150px", borderLeft: "5px solid #f44336", borderRadius: 2 }}>
              <Typography variant="caption" color="text.secondary" fontWeight="bold" textTransform="uppercase">Total de Despesas</Typography>
              <Typography variant="h6" color="error.main" fontWeight="600">
                {(despesasAbs > 0 ? -despesasAbs : 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </Typography>
            </Paper>

            <Paper sx={{ p: 2, flex: 1, minWidth: "150px", borderLeft: "5px solid #f44336", borderRadius: 2 }}>
              <Typography variant="caption" color="text.secondary" fontWeight="bold" textTransform="uppercase">Tributos (10%)</Typography>
              <Typography variant="h6" color="error.main" fontWeight="600">
                {(totalTributos > 0 ? -totalTributos : 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </Typography>
            </Paper>

            <Paper sx={{ p: 2, flex: 1, minWidth: "170px", borderLeft: "5px solid #f44336", borderRadius: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 0.5 }}>
                {editandoAdm ? (
                  <TextField
                    size="small"
                    variant="standard"
                    value={percentualAdm}
                    onChange={(e) => setPercentualAdm(e.target.value.replace(/[^0-9.,]/g, ""))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") setEditandoAdm(false);
                    }}
                    autoFocus
                    sx={{ width: 90 }}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">%</InputAdornment>,
                      sx: { fontSize: "0.75rem", fontWeight: 700 },
                    }}
                  />
                ) : (
                  <Typography variant="caption" color="text.secondary" fontWeight="bold" textTransform="uppercase">
                    Custo ADM ({percentualAdm || "0"}%)
                  </Typography>
                )}
                <IconButton
                  size="small"
                  onClick={() => setEditandoAdm((prev) => !prev)}
                  sx={{ p: 0.25 }}
                  title={editandoAdm ? "Confirmar percentual" : "Editar percentual de Custo ADM"}
                >
                  {editandoAdm ? <CheckIcon fontSize="small" color="success" /> : <EditIcon sx={{ fontSize: 15 }} />}
                </IconButton>
              </Box>
              <Typography variant="h6" color="error.main" fontWeight="600">
                {(totalCustoAdm > 0 ? -totalCustoAdm : 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </Typography>
            </Paper>

            <Paper sx={{ p: 2, flex: 1, minWidth: "150px", borderLeft: "5px solid #2196f3", borderRadius: 2 }}>
              <Typography variant="caption" color="text.secondary" fontWeight="bold" textTransform="uppercase">Total Faturado</Typography>
              <Typography variant="h6" color="primary.main" fontWeight="600">
                {valorTotalFaturado.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </Typography>
            </Paper>

            <Paper
              sx={{
                p: 2,
                flex: 1,
                minWidth: "180px",
                borderLeft: `5px solid ${isResultadoPositivo ? "#4caf50" : "#f44336"}`,
                borderRadius: 2,
                bgcolor: alpha(isResultadoPositivo ? "#4caf50" : "#f44336", 0.08),
              }}
            >
              <Typography variant="caption" color="text.secondary" fontWeight="bold" textTransform="uppercase">Resultado da Obra</Typography>
              <Typography variant="h6" color={isResultadoPositivo ? "success.main" : "error.main"} fontWeight="700">
                {resultadoObra.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </Typography>
              <Typography variant="caption" color={isResultadoPositivo ? "success.main" : "error.main"} fontWeight="700">
                {percentualResultado.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}% do faturado
              </Typography>
            </Paper>
          </Box>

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