// Puxa orçamentos do localStorage
let orcamentos = JSON.parse(localStorage.getItem("orcamentos")) || [];

// Elementos da primeira página
const listaOrcamentos = document.getElementById("listaOrcamentos");

// Variável para controlar qual evento está sendo editado
let eventoEmEdicao = null;

function adicionarOrcamento() {
  const cliente = document.getElementById("cliente").value.trim();
  const telefone = document.getElementById("telefone").value.trim();
  const cidade = document.getElementById("cidade").value.trim();
  const data = document.getElementById("data").value;
  const valor = document.getElementById("valor").value.trim();
  const descricao = document.getElementById("descricao").value.trim();

  if (!cliente || !telefone || !cidade || !data || !valor || !descricao) {
    alert("Preencha todos os campos!");
    return;
  }

  // Verifica se já existe um evento na mesma data
  const eventoExistente = orcamentos.find(evento => evento.data === data);
  if (eventoExistente) {
    alert(`Já existe um evento cadastrado para a data ${formatarData(data)}!\n\nCliente: ${eventoExistente.cliente}\nStatus: ${eventoExistente.status}`);
    return;
  }

  const novoOrcamento = {
    cliente,
    telefone,
    cidade,
    data,
    valor,
    descricao,
    status: "pendente" // padrão
  };

  orcamentos.push(novoOrcamento);
  salvarDados();
  renderizarLista();
  atualizarDashboard();
  limparCampos();
}

function limparCampos() {
  document.getElementById("cliente").value = "";
  document.getElementById("telefone").value = "";
  document.getElementById("cidade").value = "";
  document.getElementById("data").value = "";
  document.getElementById("valor").value = "";
  document.getElementById("descricao").value = "";
}

function salvarDados() {
  localStorage.setItem("orcamentos", JSON.stringify(orcamentos));
}

function aceitarEvento(index) {
  orcamentos[index].status = "aceito";
  salvarDados();
  renderizarLista();
  atualizarDashboard();
}

function editarEvento(index) {
  eventoEmEdicao = index;
  const evento = orcamentos[index];
  
  // Preenche o modal com os dados atuais
  document.getElementById("editCliente").value = evento.cliente;
  document.getElementById("editTelefone").value = evento.telefone;
  document.getElementById("editCidade").value = evento.cidade;
  document.getElementById("editData").value = evento.data;
  document.getElementById("editValor").value = evento.valor;
  document.getElementById("editDescricao").value = evento.descricao;
  
  // Abre o modal
  document.getElementById("modalEdicao").style.display = "block";
}

function fecharModal() {
  document.getElementById("modalEdicao").style.display = "none";
  eventoEmEdicao = null;
}

function salvarEdicao(event) {
  event.preventDefault();
  
  if (eventoEmEdicao === null) return;
  
  const cliente = document.getElementById("editCliente").value.trim();
  const telefone = document.getElementById("editTelefone").value.trim();
  const cidade = document.getElementById("editCidade").value.trim();
  const data = document.getElementById("editData").value;
  const valor = document.getElementById("editValor").value.trim();
  const descricao = document.getElementById("editDescricao").value.trim();

  if (!cliente || !telefone || !cidade || !data || !valor || !descricao) {
    alert("Preencha todos os campos!");
    return;
  }

  // Verifica se já existe um evento na mesma data (exceto o próprio evento sendo editado)
  const eventoExistente = orcamentos.find((evento, idx) => evento.data === data && idx !== eventoEmEdicao);
  if (eventoExistente) {
    alert(`Já existe um evento cadastrado para a data ${formatarData(data)}!\n\nCliente: ${eventoExistente.cliente}\nStatus: ${eventoExistente.status}`);
    return;
  }

  // Atualiza o evento
  orcamentos[eventoEmEdicao] = {
    ...orcamentos[eventoEmEdicao],
    cliente,
    telefone,
    cidade,
    data,
    valor,
    descricao
  };

  salvarDados();
  renderizarLista();
  atualizarDashboard();
  fecharModal();
}

function excluirEvento(index) {
  if (confirm("Tem certeza que deseja excluir este evento?")) {
    orcamentos.splice(index, 1);
    salvarDados();
    renderizarLista();
    atualizarDashboard();
  }
}

function renderizarLista() {
  if (!listaOrcamentos) return;

  listaOrcamentos.innerHTML = `
    <table border="1" cellpadding="5" style="width:100%; border-collapse:collapse;">
      <thead>
        <tr style="background:#6e0f05; color:white;">
          <th>Cliente</th>
          <th>Telefone</th>
          <th>Cidade</th>
          <th>Data</th>
          <th>Valor (R$)</th>
          <th>Descrição</th>
          <th>Status</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
        ${orcamentos.map((o, index) => `
          <tr>
            <td>${o.cliente}</td>
            <td>${o.telefone}</td>
            <td>${o.cidade}</td>
            <td>${o.data}</td>
            <td>${Number(o.valor).toFixed(2)}</td>
            <td>${o.descricao}</td>
            <td style="font-weight:bold; color:${o.status === 'aceito' ? 'green' : 'orange'};">
              ${o.status}
            </td>
            <td>
              <button onclick="editarEvento(${index})" style="margin-right:5px;">Editar</button>
              ${o.status === "pendente" ? `<button onclick="aceitarEvento(${index})" style="margin-right:5px;">Aceitar</button>` : ""}
              <button onclick="excluirEvento(${index})" style="color:red;">Excluir</button>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

// Funções do Dashboard
function atualizarDashboard() {
  atualizarCards();
  atualizarGraficoMeses();
  atualizarGraficoStatus();
}

function atualizarCards() {
  const valorTotal = orcamentos.reduce((total, evento) => total + Number(evento.valor), 0);
  const totalEventos = orcamentos.length;
  const eventosAceitos = orcamentos.filter(evento => evento.status === 'aceito').length;
  const eventosPendentes = orcamentos.filter(evento => evento.status === 'pendente').length;

  document.getElementById('valorTotal').textContent = `R$ ${valorTotal.toFixed(2)}`;
  document.getElementById('totalEventos').textContent = totalEventos;
  document.getElementById('eventosAceitos').textContent = eventosAceitos;
  document.getElementById('eventosPendentes').textContent = eventosPendentes;
}
function atualizarGraficoMeses() {
  const chartMeses = document.getElementById('chartMeses');
  if (!chartMeses) return;

  const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const eventosPorMes = new Array(12).fill(0);

  orcamentos.forEach(evento => {
    const data = new Date(evento.data);
    eventosPorMes[data.getMonth()]++;
  });

  new Chart(chartMeses, {
    type: 'bar',
    data: {
      labels: meses,
      datasets: [{
        label: 'Eventos por Mês',
        data: eventosPorMes,
        backgroundColor: '#b52e8d'
      }]
    }
  });
}


function atualizarGraficoStatus() {
  const chartStatus = document.getElementById('chartStatus');
  if (!chartStatus) return;

  const eventosAceitos = orcamentos.filter(evento => evento.status === 'aceito').length;
  const eventosPendentes = orcamentos.filter(evento => evento.status === 'pendente').length;
  const total = orcamentos.length;

  chartStatus.innerHTML = `
    <div class="chart-pie">
      <div class="pie-item">
        <div class="pie-color" style="background-color: #27ae60;"></div>
        <span class="pie-label">Aceitos</span>
        <span class="pie-value">${eventosAceitos} (${total > 0 ? Math.round((eventosAceitos/total)*100) : 0}%)</span>
      </div>
      <div class="pie-item">
        <div class="pie-color" style="background-color: #f1c40f;"></div>
        <span class="pie-label">Pendentes</span>
        <span class="pie-value">${eventosPendentes} (${total > 0 ? Math.round((eventosPendentes/total)*100) : 0}%)</span>
      </div>
      <div class="pie-item">
        <div class="pie-color" style="background-color: #6e0f05;"></div>
        <span class="pie-label">Total</span>
        <span class="pie-value">${total}</span>
      </div>
    </div>
  `;
}

// Função para formatar a data para exibição
function formatarData(dataISO) {
  const data = new Date(dataISO);
  return data.toLocaleDateString('pt-BR');
}

// Executa na primeira página
if (listaOrcamentos) {
  renderizarLista();
  atualizarDashboard();
  
  // Adiciona o event listener para o formulário de edição
  document.getElementById("formEdicao").addEventListener("submit", salvarEdicao);
  
  // Fecha o modal quando clicar fora dele
  window.onclick = function(event) {
    const modal = document.getElementById("modalEdicao");
    if (event.target === modal) {
      fecharModal();
    }
  }
}

// --------------------
// CÓDIGO DO CALENDÁRIO
// --------------------
const calendarDiv = document.getElementById("calendar");
const meses = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", 
               "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const diasSemana = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function renderizarCalendario() {
  if (!calendarDiv) return;
  calendarDiv.innerHTML = "";

  for(let ano = 2025; ano <= 2028; ano++) {
    for(let mes = 0; mes < 12; mes++) {
      const monthDiv = document.createElement("div");
      monthDiv.className = "month";

      const header = document.createElement("div");
      header.className = "month-header";
      header.textContent = `${meses[mes]} ${ano}`;
      monthDiv.appendChild(header);

      const daysHeader = document.createElement("div");
      daysHeader.className = "days-header";
      diasSemana.forEach(dia => {
        const d = document.createElement("div");
        d.textContent = dia;
        daysHeader.appendChild(d);
      });
      monthDiv.appendChild(daysHeader);

      const diasDiv = document.createElement("div");
      diasDiv.className = "days";

      const primeiroDia = new Date(ano, mes, 1);
      const primeiroDiaSemana = primeiroDia.getDay();

      for(let i=0; i<primeiroDiaSemana; i++) {
        const vazio = document.createElement("div");
        diasDiv.appendChild(vazio);
      }

      const ultimoDia = new Date(ano, mes+1, 0);

      for(let dia = 1; dia <= ultimoDia.getDate(); dia++) {
        const dataISO = `${ano}-${String(mes+1).padStart(2,"0")}-${String(dia).padStart(2,"0")}`;
        const divDia = document.createElement("div");

        const evento = orcamentos.find(o => o.data === dataISO);

        if(evento) {
          if(evento.status === "aceito") {
            divDia.className = "occupied";
          } else if(evento.status === "pendente") {
            divDia.className = "pending";
          }
          divDia.title = `Evento: ${evento.cliente}\nTelefone: ${evento.telefone}\nCidade: ${evento.cidade}`;
          divDia.addEventListener("click", () => {
            alert(
              `Evento:\n` +
              `Cliente: ${evento.cliente}\n` +
              `Telefone: ${evento.telefone}\n` +
              `Cidade: ${evento.cidade}\n` +
              `Descrição: ${evento.descricao}\n` +
              `Valor: R$${Number(evento.valor).toFixed(2)}\n` +
              `Status: ${evento.status}`
            );
          });
        } else {
          divDia.className = "available";
          divDia.title = "Data disponível";
        }

        divDia.textContent = dia;
        diasDiv.appendChild(divDia);
      }

      monthDiv.appendChild(diasDiv);
      calendarDiv.appendChild(monthDiv);
    }
  }
}

if (calendarDiv) {
  renderizarCalendario();
}
