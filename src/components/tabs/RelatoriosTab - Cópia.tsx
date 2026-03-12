import React, { useState, useEffect } from 'react';
import { Fornecedor, Fatura, NotaCredito } from '../../types';

const API_BASE = 'http://localhost:3001/api';

// Logo GESTAHORA para o relatório
const LOGO_GESTAHORA = '/assets/logo.png';

export default function RelatoriosTab() {
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [resultado, setResultado] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [mostrarRelatorioVisual, setMostrarRelatorioVisual] = useState(false);

  // Valores padrão para o relatório (mês e ano atual)
  const mes = new Date().getMonth();
  const ano = new Date().getFullYear();

  const meses = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  useEffect(() => {
    loadFornecedores();
  }, []);

  const loadFornecedores = async () => {
    try {
      const response = await fetch(`${API_BASE}/fornecedores`);
      setFornecedores(await response.json());
    } catch (err) {
      console.error('Erro ao carregar fornecedores:', err);
    }
  };

  const gerarRelatorio = async () => {
    setLoading(true);
    setResultado(null);
    setMostrarRelatorioVisual(false);

    try {
      // Relatório geral - todos os fornecedores
      const endpoint = `${API_BASE}/relatorios/avenca-geral?mes=${mes}&ano=${ano}&estado=todas`;

      const response = await fetch(endpoint);
      const data = await response.json();

      // Verificar se a resposta contém erro
      if (!response.ok) {
        throw new Error(data.erro || `Erro ${response.status}: ${response.statusText}`);
      }

      // Verificar se os dados estão completos
      if (!data.faturas || !data.resumo) {
        throw new Error('Dados incompletos recebidos do servidor');
      }

      setResultado(data);
      setMostrarRelatorioVisual(true);
    } catch (err: any) {
      console.error('Erro ao gerar relatório:', err);
      alert('❌ Erro ao gerar relatório: ' + (err.message || 'Erro desconhecido'));
    } finally {
      setLoading(false);
    }
  };

  const imprimirRelatorio = () => {
    window.print();
  };

  const formatarValor = (valor: number) => {
    return new Intl.NumberFormat('pt-PT', {
      style: 'currency',
      currency: 'EUR',
    }).format(valor);
  };

  const formatarData = (data: string) => {
    return new Date(data).toLocaleDateString('pt-PT');
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>📊 Relatórios</h2>

      {/* Botões */}
      <div style={styles.card}>
        <div style={styles.botoesContainer}>
          <button
            onClick={gerarRelatorio}
            style={styles.buttonPrimary}
            disabled={loading}
          >
            {loading ? '🔄 A gerar...' : '📊 Gerar Relatório'}
          </button>
          
          {mostrarRelatorioVisual && resultado && (
            <>
              <button onClick={imprimirRelatorio} style={styles.buttonPrint}>
                🖨️ Imprimir
              </button>
              <button onClick={() => setMostrarRelatorioVisual(false)} style={styles.buttonClose}>
                ❌ Fechar Relatório
              </button>
            </>
          )}
        </div>
      </div>

      {/* Resultado - Relatório Visual na Página */}
      {mostrarRelatorioVisual && resultado && (
        <div style={styles.relatorioCard} className="printable">
          {/* Cabeçalho com Logo */}
          <div style={styles.relatorioHeaderPrint}>
            <img src={LOGO_GESTAHORA} alt="GESTAHORA FATURAS" style={styles.relatorioLogo} />
            <div style={styles.relatorioHeaderInfo}>
              <h3 style={styles.relatorioTitlePrint}>
                📊 Relatório Geral
              </h3>
              <p style={styles.relatorioPeriodoPrint}>
                Todos os Fornecedores
                <br />
                {meses[mes]} de {ano}
              </p>
            </div>
          </div>

          {/* Resumo */}
          <div style={styles.resumoPrint}>
            <div style={styles.resumoItemPrint}>
              <span style={styles.resumoLabelPrint}>Total de Faturas</span>
              <span style={styles.resumoValorPrint}>{resultado.resumo.totalFaturas}</span>
            </div>
            <div style={styles.resumoItemPrint}>
              <span style={styles.resumoLabelPrint}>Total</span>
              <span style={styles.resumoValorPrint}>{formatarValor(resultado.resumo.total)}</span>
            </div>
            <div style={styles.resumoItemPrint}>
              <span style={styles.resumoLabelPrint}>Total Pago</span>
              <span style={{ ...styles.resumoValorPrint, color: '#27ae60' }}>
                {formatarValor(resultado.resumo.totalPago)}
              </span>
            </div>
            
            {resultado.resumo.totalNotasCredito !== undefined && (
              <div style={styles.resumoItemPrint}>
                <span style={styles.resumoLabelPrint}>Notas de Crédito</span>
                <span style={{ ...styles.resumoValorPrint, color: '#f39c12' }}>
                  {formatarValor(resultado.resumo.totalNotasCredito)}
                </span>
              </div>
            )}
            
            <div style={styles.resumoItemPrint}>
              <span style={styles.resumoLabelPrint}>Total Pendente</span>
              <span style={{ ...styles.resumoValorPrint, color: '#e74c3c' }}>
                {formatarValor(resultado.resumo.totalPendente)}
              </span>
            </div>
            
            {resultado.resumo.totalPendenteComAbate !== undefined && (
              <div style={{...styles.resumoItemPrint, background: '#d4edda', border: '2px solid #27ae60'}}>
                <span style={styles.resumoLabelPrint}>Pendente c/ Abate</span>
                <span style={{ ...styles.resumoValorPrint, color: '#155724' }}>
                  {formatarValor(resultado.resumo.totalPendenteComAbate)}
                </span>
              </div>
            )}
          </div>

          {/* Notas de Crédito Disponíveis */}
          {resultado.notasCredito && resultado.notasCredito.length > 0 && (
            <div style={styles.notasCreditoSectionPrint}>
              <h4>📝 Notas de Crédito Disponíveis</h4>
              <div style={styles.notasListPrint}>
                {resultado.notasCredito.map((nc: NotaCredito) => (
                  <div key={nc.id} style={styles.notaItemPrint}>
                    <span>{nc.numero_nota}</span>
                    <span style={styles.notaValorPrint}>{formatarValor(nc.valor)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tabela de Faturas */}
          {resultado.faturas.length > 0 ? (
            <div style={styles.tableContainerPrint}>
              <table style={styles.tablePrint}>
                <thead style={styles.tableHeaderPrint}>
                  <tr>
                    <th style={styles.tableCellPrint}>Número</th>
                    <th style={styles.tableCellPrint}>Fornecedor</th>
                    <th style={styles.tableCellPrint}>Valor</th>
                    <th style={styles.tableCellPrint}>Emissão</th>
                    <th style={styles.tableCellPrint}>Vencimento</th>
                    <th style={styles.tableCellPrint}>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {resultado.faturas.map((fatura: Fatura, index: number) => (
                    <tr 
                      key={fatura.id}
                      style={index % 2 === 0 ? styles.tableRowEvenPrint : styles.tableRowOddPrint}
                    >
                      <td style={styles.tableCellPrint}>{fatura.numero_fatura}</td>
                      <td style={styles.tableCellPrint}>{fatura.fornecedor_nome}</td>
                      <td style={{...styles.tableCellPrint, ...styles.valorPrint}}>{formatarValor(fatura.valor)}</td>
                      <td style={styles.tableCellPrint}>{formatarData(fatura.data_emissao)}</td>
                      <td style={styles.tableCellPrint}>{fatura.data_vencimento ? formatarData(fatura.data_vencimento) : '-'}</td>
                      <td style={styles.tableCellPrint}>
                        <span style={{
                          ...styles.badgePrint,
                          backgroundColor: fatura.pago ? '#d4edda' : '#f8d7da',
                          color: fatura.pago ? '#155724' : '#721c24',
                        }}>
                          {fatura.pago ? '✅ Pago' : '❌ Pendente'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={styles.emptyPrint}>Nenhuma fatura encontrada para o período selecionado</p>
          )}

          {/* Footer */}
          <div style={styles.relatorioFooterPrint}>
            <p>GESTAHORA FATURAS - Relatório gerado em {new Date().toLocaleString('pt-PT')}</p>
          </div>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    animation: 'fadeIn 0.3s ease-out',
  },
  title: {
    color: 'white',
    marginBottom: '20px',
  },
  card: {
    background: 'white',
    borderRadius: '12px',
    padding: '25px',
    marginBottom: '20px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
  },
  botoesContainer: {
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: '10px',
    flexWrap: 'wrap',
  },
  buttonPrimary: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 600,
  },
  // Estilos para o relatório visual na página
  relatorioCard: {
    background: 'white',
    borderRadius: '12px',
    padding: '30px',
    marginBottom: '20px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
    border: '1px solid #e0e0e0',
  },
  relatorioHeaderPrint: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    marginBottom: '25px',
    paddingBottom: '20px',
    borderBottom: '2px solid #667eea',
  },
  relatorioLogo: {
    width: '120px',
    height: 'auto',
  },
  relatorioHeaderInfo: {
    flex: 1,
  },
  relatorioTitlePrint: {
    margin: '0 0 5px 0',
    color: '#333',
    fontSize: '22px',
  },
  relatorioPeriodoPrint: {
    color: '#666',
    margin: 0,
    fontSize: '14px',
  },
  resumoPrint: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
    gap: '12px',
    marginBottom: '25px',
  },
  resumoItemPrint: {
    background: '#f8f9fa',
    padding: '15px',
    borderRadius: '8px',
    textAlign: 'center',
    border: '1px solid #e0e0e0',
  },
  resumoLabelPrint: {
    display: 'block',
    fontSize: '11px',
    color: '#666',
    marginBottom: '5px',
    textTransform: 'uppercase',
  },
  resumoValorPrint: {
    display: 'block',
    fontSize: '18px',
    fontWeight: 700,
    color: '#333',
  },
  notasCreditoSectionPrint: {
    background: '#fff3cd',
    padding: '15px',
    borderRadius: '8px',
    marginBottom: '20px',
    border: '1px solid #f39c12',
  },
  notasListPrint: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
    marginTop: '10px',
  },
  notaItemPrint: {
    background: 'white',
    padding: '8px 12px',
    borderRadius: '4px',
    display: 'flex',
    justifyContent: 'space-between',
    gap: '15px',
    fontSize: '13px',
    border: '1px solid #ddd',
  },
  notaValorPrint: {
    fontWeight: 600,
    color: '#f39c12',
  },
  tableContainerPrint: {
    overflowX: 'auto',
    borderRadius: '8px',
    border: '1px solid #e0e0e0',
  },
  tablePrint: {
    width: '100%',
    borderCollapse: 'separate',
    borderSpacing: '0',
    fontSize: '13px',
  },
  tableHeaderPrint: {
    backgroundColor: '#2d3748',
    color: 'white',
  },
  tableRowEvenPrint: {
    backgroundColor: '#f7fafc',
  },
  tableRowOddPrint: {
    backgroundColor: 'white',
  },
  tableCellPrint: {
    padding: '12px 10px',
    borderBottom: '1px solid #e0e0e0',
    verticalAlign: 'middle',
  },
  valorPrint: {
    fontWeight: 600,
    color: '#27ae60',
  },
  badgePrint: {
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 600,
  },
  emptyPrint: {
    textAlign: 'center',
    color: '#999',
    padding: '40px',
  },
  relatorioFooterPrint: {
    marginTop: '25px',
    paddingTop: '15px',
    borderTop: '1px solid #e0e0e0',
    textAlign: 'center',
    fontSize: '12px',
    color: '#999',
  },
  buttonPrint: {
    background: '#27ae60',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 600,
  },
  buttonClose: {
    background: '#95a5a6',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 600,
  },
};
