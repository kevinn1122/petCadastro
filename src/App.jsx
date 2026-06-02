import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

function App() {
  const [pagina, setPagina] =
    useState("agendamentos");

  const [cliente, setCliente] =
    useState("");

  const [telefone, setTelefone] =
    useState("");

  const [pet, setPet] =
    useState("");

  const [raca, setRaca] =
    useState("");

  const [especie, setEspecie] =
    useState("");

  const [servico, setServico] =
    useState("");

  const [tipo, setTipo] =
    useState("");

  const [frequencia, setFrequencia] =
    useState("");

  const [inicioPacote, setInicioPacote] =
    useState("");

  const [fimPacote, setFimPacote] =
    useState("");

  const [valor, setValor] =
    useState("");

  const [data, setData] =
    useState("");

  const [horario, setHorario] =
    useState("");

  const [observacao, setObservacao] =
    useState("");

  const [foto, setFoto] =
    useState(null);

  const [pesquisa, setPesquisa] =
    useState("");

  const [agendamentos, setAgendamentos] =
    useState([]);

  const [historico, setHistorico] =
    useState([]);

  useEffect(() => {
    buscarAgendamentos();
    buscarHistorico();
  }, []);

  async function buscarAgendamentos() {
    const { data, error } =
      await supabase
        .from("agendamentos")
        .select("*")
        .order("id", {
          ascending: false,
        });

    if (error) {
      console.log(error);
      return;
    }

    setAgendamentos(data || []);
  }

  async function buscarHistorico() {
  const {
    data,
    error,
  } = await supabase
    .from("historico_pet")
    .select("*")
    .order("id", {
      ascending: false,
    });

  console.log(
    "HISTORICO DATA:",
    data
  );

  console.log(
    "HISTORICO ERROR:",
    error
  );

  if (error) {
    alert(
      "Erro ao carregar histórico"
    );

    console.log(error);
    return;
  }

  setHistorico(data || []);
}

  function formatarTelefone(valor) {
    valor =
      valor.replace(/\D/g, "");

    valor =
      valor.slice(0, 11);

    valor = valor.replace(
      /^(\d{2})(\d)/g,
      "($1) $2"
    );

    valor = valor.replace(
      /(\d)(\d{4})$/,
      "$1-$2"
    );

    return valor;
  }

  async function agendar() {
    if (
      !cliente ||
      !telefone ||
      !pet ||
      !raca ||
      !especie ||
      !servico ||
      !tipo ||
      !valor ||
      !data ||
      !horario
    ) {
      alert(
        "Preencha todos os campos"
      );
      return;
    }

    let fotoUrl = "";

    if (foto) {
      const nomeArquivo =
        Date.now() +
        "-" +
        foto.name;

      const {
        error: erroUpload,
      } =
        await supabase.storage
          .from("pets")
          .upload(
            nomeArquivo,
            foto
          );

      if (erroUpload) {
        console.log(
          erroUpload
        );

        alert(
          "Erro ao enviar foto"
        );

        return;
      }

      fotoUrl =
        `https://anirvxqooaryuwiogzqj.supabase.co/storage/v1/object/public/pets/${nomeArquivo}`;
    }

    const { error } =
      await supabase
        .from("agendamentos")
        .insert([
          {
            cliente,
            telefone,
            pet,
            raca,
            especie,
            servico,
            tipo,
            frequencia,
            inicio_pacote:
              inicioPacote,
            fim_pacote:
              fimPacote,
            valor,
            data,
            horario,
            observacao,
            foto: fotoUrl,
            status:
              "⏳ Aguardando",
          },
        ]);

    if (error) {
      console.log(error);

      alert(
        "Erro ao salvar"
      );

      return;
    }

   const {
  data: historicoData,
  error: erroHistorico,
} = await supabase
  .from("historico_pet")
  .insert([
    {
      pet,
      tutor: cliente,
      telefone,
      raca,
      especie,
      servico,
      tipo,
      frequencia,
      inicio_pacote:
        inicioPacote || "",
      fim_pacote:
        fimPacote || "",
      valor,
      observacao:
        observacao || "",
      foto:
        fotoUrl || "",
      data,
    },
  ])
  .select();

console.log(
  "SALVOU HISTORICO:",
  historicoData
);

console.log(
  "ERRO HISTORICO:",
  erroHistorico
);

if (erroHistorico) {
  console.log(
    "Erro histórico:",
    erroHistorico
  );
}
    alert(
      "Agendamento salvo!"
    );

    limparCampos();

    buscarAgendamentos();
    buscarHistorico();
  }

  function limparCampos() {
    setCliente("");
    setTelefone("");
    setPet("");
    setRaca("");
    setEspecie("");
    setServico("");
    setTipo("");
    setFrequencia("");
    setInicioPacote("");
    setFimPacote("");
    setValor("");
    setData("");
    setHorario("");
    setObservacao("");
    setFoto(null);
  }

  async function excluir(id) {
    const confirmar =
      window.confirm(
        "Deseja excluir esse agendamento?"
      );

    if (!confirmar)
      return;

    await supabase
      .from("agendamentos")
      .delete()
      .eq("id", id);

    buscarAgendamentos();
  }

  async function excluirHistorico(id) {
  const confirmar =
    window.confirm(
      "Deseja excluir esse pet do histórico?"
    );

  if (!confirmar) return;

  await supabase
    .from("historico_pet")
    .delete()
    .eq("id", id);

  buscarHistorico();
}

  async function status(
    id,
    novo
  ) {
    await supabase
      .from("agendamentos")
      .update({
        status: novo,
      })
      .eq("id", id);

    buscarAgendamentos();
  }

  function whatsapp(item) {
    const msg =
      `Olá ${item.cliente}! 😄%0A%0A` +
      `🐶 Pet: ${item.pet}%0A` +
      `🛁 Serviço: ${item.servico}%0A` +
      `💰 Valor: R$ ${item.valor}%0A` +
      `📅 Data: ${item.data}%0A` +
      `⏰ Horário: ${item.horario}`;

    const tel =
      item.telefone.replace(
        /\D/g,
        ""
      );

    window.open(
      `https://wa.me/55${tel}?text=${msg}`
    );
  }

  const petsFiltrados =
  pesquisa.trim() === ""
    ? historico
    : historico.filter((i) =>
        i.pet
          ?.toLowerCase()
          .includes(
            pesquisa.toLowerCase()
          )
      );

      const hoje = new Date()
  .toISOString()
  .split("T")[0];

const agendamentosHoje =
  agendamentos.filter(
    (item) =>
      item.data === hoje
  );

const faturamentoHoje =
  agendamentosHoje.reduce(
    (total, item) => {
      const valorNumero =
        parseFloat(
          item.valor
            ?.replace(",", ".")
            ?.replace("R$", "")
        ) || 0;

      return (
        total + valorNumero
      );
    },
    0
  );

const petsHoje =
  agendamentosHoje.length;

const emBanho =
  agendamentosHoje.filter(
    (item) =>
      item.status ===
      "🛁 Em Banho"
  ).length;

const finalizados =
  agendamentosHoje.filter(
    (item) =>
      item.status ===
      "✅ Finalizado"
  ).length;
  
    return (
    <div style={container}>
      <div style={menu}>
        <h1 style={logo}>
          🐾 Pet do Japa
        </h1>

        <div
          style={menuItem}
          onClick={() =>
            setPagina(
              "agendamentos"
            )
          }
        >
          📅 Agendamentos
        </div>

        <div
          style={menuItem}
          onClick={() =>
            setPagina(
              "historico"
            )
          }
        >
          📋 Histórico
        </div>
      </div>

      <div style={conteudo}>

  <div style={dashboard}>
    <div style={dashCard}>
      <h3>🐾 Pets Hoje</h3>
      <h1>{petsHoje}</h1>
    </div>

    <div style={dashCard}>
      <h3>💰 Faturamento</h3>
      <h1>
        R$ {faturamentoHoje}
      </h1>
    </div>

    <div style={dashCard}>
      <h3>🛁 Em Banho</h3>
      <h1>{emBanho}</h1>
    </div>

    <div style={dashCard}>
      <h3>✅ Finalizados</h3>
      <h1>{finalizados}</h1>
    </div>
  </div>

  {pagina ===
    "agendamentos" && (
          <>
            <div style={formCard}>
              <h1>
                Novo Agendamento
              </h1>

              <input
                placeholder="Nome do tutor"
                value={cliente}
                onChange={(e) =>
                  setCliente(
                    e.target.value
                  )
                }
                style={input}
              />

              <input
                placeholder="(11) 99999-9999"
                value={telefone}
                onChange={(e) =>
                  setTelefone(
                    formatarTelefone(
                      e.target.value
                    )
                  )
                }
                style={input}
              />

              <input
                placeholder="Nome do pet"
                value={pet}
                onChange={(e) =>
                  setPet(
                    e.target.value
                  )
                }
                style={input}
              />

              <input
                placeholder="Raça"
                value={raca}
                onChange={(e) =>
                  setRaca(
                    e.target.value
                  )
                }
                style={input}
              />

              <input
                placeholder="Espécie"
                value={especie}
                onChange={(e) =>
                  setEspecie(
                    e.target.value
                  )
                }
                style={input}
              />

              <select
                value={servico}
                onChange={(e) =>
                  setServico(
                    e.target.value
                  )
                }
                style={input}
              >
                <option value="">
                  Serviço
                </option>
                <option>
                  🛁 Banho
                </option>
                <option>
                  ✂️ Banho e Tosa
                </option>
              </select>

              <select
                value={tipo}
                onChange={(e) =>
                  setTipo(
                    e.target.value
                  )
                }
                style={input}
              >
                <option value="">
                  Tipo
                </option>

                <option>
                  💲 Avulso
                </option>

                <option>
                  📦 Pacote
                </option>
              </select>

              {tipo ===
                "📦 Pacote" && (
                <>
                  <select
                    value={
                      frequencia
                    }
                    onChange={(
                      e
                    ) =>
                      setFrequencia(
                        e.target
                          .value
                      )
                    }
                    style={input}
                  >
                    <option value="">
                      Frequência
                    </option>

                    <option>
                      📅 Semanal
                    </option>

                    <option>
                      📅 Quinzenal
                    </option>
                  </select>

                  <input
                    type="date"
                    min="2025-01-01"
                    max="2099-12-31"
                    value={
                      inicioPacote
                    }
                    onChange={(
                      e
                    ) =>
                      setInicioPacote(
                        e.target
                          .value
                      )
                    }
                    style={input}
                  />

                  <input
                    type="date"
                    min="2025-01-01"
                    max="2099-12-31"
                    value={
                      fimPacote
                    }
                    onChange={(
                      e
                    ) =>
                      setFimPacote(
                        e.target
                          .value
                      )
                    }
                    style={input}
                  />
                </>
              )}

              <input
                placeholder="Valor do serviço"
                value={valor}
                onChange={(e) =>
                  setValor(
                    e.target.value
                  )
                }
                style={input}
              />

              <input
                type="date"
                min="2025-01-01"
                max="2099-12-31"
                value={data}
                onChange={(e) =>
                  setData(
                    e.target.value
                  )
                }
                style={input}
              />

              <input
                type="time"
                step="60"
                value={horario}
                onChange={(e) =>
                  setHorario(
                    e.target.value
                  )
                }
                style={input}
              />

              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setFoto(
                    e.target
                      .files[0]
                  )
                }
                style={input}
              />

              <textarea
                placeholder="Observações do pet..."
                value={
                  observacao
                }
                onChange={(e) =>
                  setObservacao(
                    e.target.value
                  )
                }
                style={textarea}
              />

              <button
                onClick={
                  agendar
                }
                style={botao}
              >
                Salvar
                Agendamento
              </button>
            </div>

            <h1 style={titulo}>
              📅 Agendamentos
            </h1>

            {agendamentos.map(
              (item) => (
                <div
                  key={item.id}
                  style={card}
                >
                  {item.foto && (
                    <img
                      src={
                        item.foto
                      }
                      alt={
                        item.pet
                      }
                      style={
                        fotoPet
                      }
                    />
                  )}

                  <div
                    style={
                      cardTop
                    }
                  >
                    <h2>
                      🐶{" "}
                      {
                        item.pet
                      }
                    </h2>

                    <span
                      style={
                        statusStyle
                      }
                    >
                      {
                        item.status
                      }
                    </span>
                  </div>

                  <p>
                    👤{" "}
                    {
                      item.cliente
                    }
                  </p>

                  <p>
                    📞{" "}
                    {
                      item.telefone
                    }
                  </p>

                  <p>
                    🛁{" "}
                    {
                      item.servico
                    }
                  </p>

                  <p>
                    💰 R${" "}
                    {
                      item.valor
                    }
                  </p>

                  <p>
                    📅{" "}
                    {
                      item.data
                    }
                  </p>

                  <p>
                    ⏰{" "}
                    {
                      item.horario
                    }
                  </p>

                  <div
                    style={
                      buttons
                    }
                  >
                    <button
                      style={
                        small
                      }
                      onClick={() =>
                        status(
                          item.id,
                          "🛁 Em Banho"
                        )
                      }
                    >
                      Banho
                    </button>

                    <button
                      style={
                        green
                      }
                      onClick={() =>
                        status(
                          item.id,
                          "✅ Finalizado"
                        )
                      }
                    >
                      Finalizar
                    </button>

                    <button
                      style={
                        whats
                      }
                      onClick={() =>
                        whatsapp(
                          item
                        )
                      }
                    >
                      WhatsApp
                    </button>

                    <button
                      style={
                        red
                      }
                      onClick={() =>
                        excluir(
                          item.id
                        )
                      }
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              )
            )}
          </>
        )}

       {pagina === "historico" && (
  <>
    <h1
      style={{
        fontSize: "32px",
        marginBottom: "20px",
        color: "#1f2937",
      }}
    >
      📋 Histórico dos Pets
    </h1>

    <input
      placeholder="Pesquisar pet..."
      value={pesquisa}
      onChange={(e) =>
        setPesquisa(e.target.value)
      }
      style={{
        width: "100%",
        padding: "18px",
        borderRadius: "18px",
        border: "2px solid #dbeafe",
        marginBottom: "30px",
        fontSize: "16px",
        outline: "none",
        boxSizing: "border-box",
        boxShadow:
          "0 5px 15px rgba(0,0,0,0.05)",
      }}
    />

    <div
      style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit,minmax(300px,1fr))",
        gap: "20px",
      }}
    >
      {petsFiltrados.map((item) => (
        <div
          key={item.id}
          style={{
            background: "#fff",
            borderRadius: "30px",
            padding: "25px",
            boxShadow:
              "0 10px 30px rgba(0,0,0,0.08)",
            textAlign: "center",
            transition: "0.2s",
          }}
        >
          <div
            style={{
              background:
                "linear-gradient(180deg,#4facfe,#00c6fb)",
              height: "90px",
              borderRadius:
                "30px 30px 0 0",
              margin:
                "-25px -25px 20px -25px",
            }}
          />

          {item.foto ? (
            <img
              src={item.foto}
              alt={item.pet}
              style={{
                width: "130px",
                height: "130px",
                borderRadius: "50%",
                objectFit: "cover",
                border:
                  "6px solid white",
                marginTop: "-85px",
                boxShadow:
                  "0 5px 20px rgba(0,0,0,0.15)",
              }}
            />
          ) : (
            <div
              style={{
                width: "130px",
                height: "130px",
                borderRadius: "50%",
                background: "#dbeafe",
                margin:
                  "-85px auto 0 auto",
                display: "flex",
                justifyContent:
                  "center",
                alignItems:
                  "center",
                fontSize: "50px",
              }}
            >
              🐶
            </div>
          )}

          <h2
            style={{
              marginTop: "20px",
              marginBottom: "8px",
              color: "#111827",
              fontSize: "28px",
            }}
          >
            {item.pet}
          </h2>

          <p
            style={{
              color: "#6b7280",
              marginBottom: "25px",
            }}
          >
            {item.raca} •{" "}
            {item.especie}
          </p>

          <div
            style={{
              textAlign: "left",
              display: "flex",
              flexDirection:
                "column",
              gap: "10px",
              background:
                "#f8fbff",
              borderRadius: "20px",
              padding: "18px",
            }}
          >
            <p>
              👤 <b>Tutor:</b>{" "}
              {item.tutor}
            </p>

            <p>
              📞 <b>Telefone:</b>{" "}
              {item.telefone}
            </p>

            <p>
              ✂️ <b>Serviço:</b>{" "}
              {item.servico}
            </p>

            <p>
              💰 <b>Valor:</b> R$ {" "}
              {item.valor}
            </p>

            <p>
              📅 <b>Data:</b>{" "}
              {item.data}
            </p>

            <p>
              📝{" "}
              <b>Observação:</b>{" "}
              {item.observacao ||
                "Nenhuma"}
            </p>

            <button
  onClick={() =>
    excluirHistorico(item.id)
  }
  style={{
    marginTop: "15px",
    width: "100%",
    padding: "14px",
    border: "none",
    borderRadius: "16px",
    background: "#ff4444",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer",
    fontSize: "15px",
  }}
>
  🗑️ Excluir Histórico
</button>
          </div>
        </div>
      ))}
    </div>
  </>
)}
      </div>
    </div>
  );
}

const container = {
  display: "flex",
  minHeight: "100vh",
  background: "#eef4ff",
  fontFamily: "Arial",
};

const menu = {
  width: "250px",
  background:
    "linear-gradient(180deg,#0099ff,#005eff)",
  padding: "30px 20px",
  color: "#fff",
};

const logo = {
  marginBottom: "40px",
};

const menuItem = {
  padding: "15px",
  borderRadius: "14px",
  marginBottom: "15px",
  background:
    "rgba(255,255,255,0.15)",
  cursor: "pointer",
};

const conteudo = {
  flex: 1,
  padding: "30px",
};

const formCard = {
  background: "#fff",
  padding: "25px",
  borderRadius: "22px",
  boxShadow:
    "0 8px 20px rgba(0,0,0,0.08)",
};

const input = {
  width: "100%",
  padding: "14px",
  marginBottom: "15px",
  borderRadius: "14px",
  border: "1px solid #ddd",
  boxSizing: "border-box",
};

const textarea = {
  width: "100%",
  height: "100px",
  padding: "14px",
  borderRadius: "14px",
  border: "1px solid #ddd",
  resize: "none",
};

const botao = {
  width: "100%",
  padding: "16px",
  background:
    "linear-gradient(90deg,#00bfff,#0066ff)",
  border: "none",
  borderRadius: "15px",
  color: "#fff",
  fontWeight: "bold",
  cursor: "pointer",
};

const titulo = {
  marginTop: "35px",
};

const card = {
  background: "#fff",
  padding: "20px",
  borderRadius: "20px",
  marginTop: "20px",
  boxShadow:
    "0 5px 20px rgba(0,0,0,0.08)",
};

const cardTop = {
  display: "flex",
  justifyContent: "space-between",
};

const statusStyle = {
  background: "#eef4ff",
  padding: "8px 12px",
  borderRadius: "12px",
};

const buttons = {
  display: "flex",
  gap: "10px",
  flexWrap: "wrap",
  marginTop: "20px",
};

const small = {
  padding: "10px",
  border: "none",
  borderRadius: "10px",
  cursor: "pointer",
};

const green = {
  padding: "10px",
  border: "none",
  borderRadius: "10px",
  background: "#00c853",
  color: "#fff",
};

const red = {
  padding: "10px",
  border: "none",
  borderRadius: "10px",
  background: "#ff4444",
  color: "#fff",
};

const whats = {
  padding: "10px",
  border: "none",
  borderRadius: "10px",
  background: "#25D366",
  color: "#fff",
};

const fotoPet = {
  width: "120px",
  height: "120px",
  borderRadius: "18px",
  objectFit: "cover",
  marginBottom: "15px",
};

const dashboard = {
  display: "grid",
  gridTemplateColumns:
    "repeat(auto-fit,minmax(180px,1fr))",
  gap: "20px",
  marginBottom: "30px",
};

const dashCard = {
  background: "#fff",
  padding: "25px",
  borderRadius: "22px",
  boxShadow:
    "0 8px 20px rgba(0,0,0,0.08)",
  textAlign: "center",
};

export default App;