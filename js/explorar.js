const STORAGE_USERS_KEY = 'app_users_db';
const STORAGE_SESSION_KEY = 'app_current_user_email';

const inMarca = document.getElementById('inMarca');
const inModelo = document.getElementById('inModelo');
const btFiltrar = document.getElementById('btFiltrar');
const btLimpar = document.getElementById('btLimpar');
const lista = document.getElementById("lista");
const selOrdenacao = document.getElementById("selOrdenacao");
const radioCrescente = document.getElementById("radioCrescente");
const btOrdenar = document.getElementById("btOrdenar");
const veiculosCadastrados = JSON.parse(localStorage.getItem('veiculos')) || [];

// EDIÇÃO
const dialogEditar = document.getElementById("dialogEditar");
const formEditar = document.getElementById("formEditar");
const btCancelar = document.getElementById("btCancelar");
const campos = {
    marca: document.getElementById("edMarca"),
    modelo: document.getElementById("edModelo"),
    ano: document.getElementById("edAno"),
    descricao: document.getElementById("edDescricao")
};
let veiculoEmEdicao = null;

function obterUsuarioLogado() {
    try {
        const email = localStorage.getItem(STORAGE_SESSION_KEY);
        if (!email) return null;

        const users = JSON.parse(localStorage.getItem(STORAGE_USERS_KEY)) || [];
        return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
    } catch {
        return null;
    }
}

function usuarioEhAdmin() {
    const usuario = obterUsuarioLogado();
    return Boolean(usuario && usuario.role === 'admin');
}

const vetorTeste = [
    { marca: 'honda', modelo: 'cg160' },
    { marca: 'honda', modelo: 'fz250' },
    { marca: 'bajaj', modelo: 'd400' },
    { marca: 'bajaj', modelo: 'd250' },
    { marca: 'royal enfield', modelo: 'b350' },
];

export function filtrar(_marca, _modelo) {
    let motos = vetorTeste.filter(moto => (moto.marca == _marca && moto.modelo == _modelo) || (_marca == "" && moto.modelo == _modelo) || (moto.marca == _marca && _modelo == ""));
    let txtFormatado = motos.map(moto => `Moto da marca: ${moto.marca} e modelo: ${moto.modelo}`).join("\n");

    if (motos.length == 0) {
        console.log("modelo ou marca não encontrados");
    } else {
        console.log(txtFormatado);
    }
}

export function limparCampos(vetCampos) {
    vetCampos.forEach(campo => {
        campo.value = "";
    });
}

function salvarVeiculos() {
    localStorage.setItem('veiculos', JSON.stringify(veiculosCadastrados));
    location.reload();
}

function criarCard(veiculo) {
    const card = document.createElement("div");
    card.classList.add("card");

    const elementoImagem = document.createElement("img");
    elementoImagem.src = veiculo.imagem;
    elementoImagem.alt = veiculo.modelo;
    const elementoModelo = document.createElement("h2");
    elementoModelo.textContent = veiculo.modelo;
    const elementoDescricao = document.createElement("p");
    elementoDescricao.textContent = veiculo.descricao;
    const elementoMarca = document.createElement("p");
    elementoMarca.textContent = veiculo.marca;
    const elementoAno = document.createElement("p");
    elementoAno.textContent = veiculo.ano;

    card.append(elementoImagem, elementoModelo, elementoDescricao,
        elementoMarca, elementoAno);

    if (usuarioEhAdmin()) {
        const btEditar = document.createElement("button");
        btEditar.textContent = "Editar";
        btEditar.addEventListener("click", () => abrirEdicao(veiculo));

        const btExcluir = document.createElement("button");
        btExcluir.classList.add("btExcluir");
        btExcluir.setAttribute("aria-label", "Excluir veículo");
        btExcluir.innerHTML = '<ion-icon name="trash-outline"></ion-icon>';
        btExcluir.addEventListener("click", () => excluirVeiculo(veiculo));

        card.append(btEditar, btExcluir);
    }

    lista.append(card);
    return card;
}

function abrirEdicao(veiculo) {
    if (!usuarioEhAdmin()) return;
    veiculoEmEdicao = veiculo;
    for (const nome in campos) campos[nome].value = veiculo[nome];
    dialogEditar.showModal();
}

function excluirVeiculo(veiculo) {
    if (!usuarioEhAdmin()) return;
    if (!confirm(`Excluir ${veiculo.marca} ${veiculo.modelo}?`)) return;

    veiculosCadastrados.splice(veiculosCadastrados.indexOf(veiculo), 1);
    salvarVeiculos();
}

function ordenarLista() {
    if (selOrdenacao.value !== "nome") return;

    const sentido = radioCrescente.checked ? 1 : -1;
    const ordenados = veiculosCadastrados.toSorted((a, b) =>
        sentido * `${a.marca} ${a.modelo}`.localeCompare(`${b.marca} ${b.modelo}`)
    );

    lista.innerHTML = "";
    ordenados.forEach(criarCard);
}

btFiltrar.addEventListener('click', () => filtrar(inMarca.value, inModelo.value));
btLimpar.addEventListener('click', () => limparCampos([inMarca, inModelo]));
btOrdenar.addEventListener('click', ordenarLista);
btCancelar.addEventListener('click', () => dialogEditar.close());

formEditar.addEventListener('submit', (event) => {
    if (!usuarioEhAdmin() || !veiculoEmEdicao) {
        event.preventDefault();
        dialogEditar.close();
        return;
    }

    for (const nome in campos) veiculoEmEdicao[nome] = campos[nome].value.trim();
    salvarVeiculos();
});

veiculosCadastrados.forEach(criarCard);
