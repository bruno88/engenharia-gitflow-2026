const inMarca = document.getElementById('inMarca');
const inModelo = document.getElementById('inModelo');
const btFiltrar = document.getElementById('btFiltrar');
const btLimpar = document.getElementById('btLimpar');
const lista = document.getElementById("lista");
const selOrdenacao = document.getElementById("selOrdenacao");
const radioCrescente = document.getElementById("radioCrescente");
const radioDecrescente = document.getElementById("radioDecrescente");
const btOrdenar = document.getElementById("btOrdenar");
const veiculosCadastrados = JSON.parse(localStorage.getItem('veiculos')) || [];

const vetorTeste = [
    { marca: 'honda', modelo: 'cg160' },
    { marca: 'honda', modelo: 'fz250' },
    { marca: 'bajaj', modelo: 'd400' },
    { marca: 'bajaj', modelo: 'd250' },
    { marca: 'royal enfield', modelo: 'b350' },
];

export function filtrar(_marca, _modelo) {

    let motos = vetorTeste.filter(moto => (moto.marca == _marca && moto.modelo == _modelo) || (_marca == "" && moto.modelo == _modelo) || (moto.marca == _marca && _modelo == ""));
    let txtFormatado = motos.map(moto => `Moto da marca: ${moto.marca} e modelo: ${moto.modelo}`).join("\n"); //tava usando forEach porem ele SEMPRE retorna undefined, o certo é map

    if (veiculos.length == 0) {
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

btFiltrar.addEventListener('click', () => {
    filtrar(inMarca.value, inModelo.value);
});

btLimpar.addEventListener('click', () => {
    limparCampos([inMarca, inModelo]);
});

btOrdenar.addEventListener('click', () => {
    ordenarLista();
});

function criarCard(marca, modelo, ano, imagem, descricao) {
    const card = document.createElement("div");
    card.classList.add("card");
    const elementoModelo = document.createElement("h2");
    elementoModelo.textContent = modelo;
    const elementoDescricao = document.createElement("p");
    elementoDescricao.textContent = descricao;
    const elementoMarca = document.createElement("p");
    elementoMarca.textContent = marca;
    const elementoAno = document.createElement("p");
    elementoAno.textContent = ano;
    const elementoImagem = document.createElement("img");
    elementoImagem.src = imagem;
    elementoImagem.alt = modelo;

    card.append(
        elementoImagem,
        elementoModelo,
        elementoDescricao,
        elementoMarca,
        elementoAno
    );

    lista.append(card);

    return card;
}

veiculosCadastrados.forEach(veiculo => {
    criarCard(
        veiculo.marca,
        veiculo.modelo,
        veiculo.ano,
        veiculo.imagem,
        veiculo.descricao
    );
});

function ordenarLista() {
    const valor = selOrdenacao.value;
    switch (valor) {
        case "nome":
            if (radioCrescente.checked) {
                let veiculosOrdenados = veiculosCadastrados.toSorted((a, b) =>
                    `${a.marca} ${a.modelo}`.localeCompare(`${b.marca} ${b.modelo}`)
                );

                lista.innerHTML = "";
                veiculosOrdenados.forEach(veiculo => {
                    criarCard(
                        veiculo.marca,
                        veiculo.modelo,
                        veiculo.ano,
                        veiculo.imagem,
                        veiculo.descricao
                    );
                });
            } else {
                let veiculosOrdenados = veiculosCadastrados.toSorted((a, b) =>
                    `${b.marca} ${b.modelo}`.localeCompare(`${a.marca} ${a.modelo}`)
                );

                lista.innerHTML = "";
                veiculosOrdenados.forEach(veiculo => {
                    criarCard(
                        veiculo.marca,
                        veiculo.modelo,
                        veiculo.ano,
                        veiculo.imagem,
                        veiculo.descricao
                    );
                });
            }
            break;
    }
}

