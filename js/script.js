const API_URL = 'https://restcountries.com/v3.1/all?fields=name,translations,cca3,flags,capital,region,subregion,population,languages,currencies';
const API_RESERVA = 'https://cdn.jsdelivr.net/npm/world-countries@5.1.0/countries.json';

const campoBusca = document.getElementById('busca');
const selectRegiao = document.getElementById('regiao');
const filtros = document.getElementById('filtros');
const mensagem = document.getElementById('mensagem');
const conteudo = document.getElementById('conteudo');

const regioes = {
  Africa: 'África',
  Americas: 'Américas',
  Asia: 'Ásia',
  Europe: 'Europa',
  Oceania: 'Oceania',
  Antarctic: 'Antártida'
};

let paises = [];

async function buscarPaises() {
  mensagem.textContent = 'Carregando países...';
  conteudo.innerHTML = '';

  try {
    const resposta = await fetch(API_URL);
    if (!resposta.ok) {
      throw new Error('Erro na requisição: ' + resposta.status);
    }
    paises = await resposta.json();
  } catch (erro) {
    console.log('API principal falhou, tentando a reserva...', erro);

    try {
      const resposta = await fetch(API_RESERVA);
      if (!resposta.ok) {
        throw new Error('Erro na requisição: ' + resposta.status);
      }
      const dados = await resposta.json();

      paises = dados.map(function (pais) {
        pais.flags = { png: 'https://flagcdn.com/w320/' + pais.cca2.toLowerCase() + '.png' };
        return pais;
      });
    } catch (erro2) {
      console.log(erro2);
      mostrarErro();
      return;
    }
  }

  mensagem.textContent = '';
  mostrarLista();
}

function mostrarErro() {
  filtros.style.display = 'none';
  mensagem.textContent = '';
  conteudo.innerHTML = `
    <div class="erro">
      <p>Não foi possível carregar os países. A API pode estar fora do ar ou você está sem internet.</p>
      <button onclick="tentarNovamente()">Tentar novamente</button>
    </div>
  `;
}

function tentarNovamente() {
  filtros.style.display = 'flex';
  buscarPaises();
}

function nomeDoPais(pais) {
  if (pais.translations && pais.translations.por) {
    return pais.translations.por.common;
  }
  return pais.name.common;
}

function formatarPopulacao(numero) {
  if (numero === undefined) {
    return 'Não informado';
  }
  return numero.toLocaleString('pt-BR');
}

function mostrarLista() {
  filtros.style.display = 'flex';

  const textoBusca = campoBusca.value.toLowerCase();
  const regiao = selectRegiao.value;

  let lista = paises.filter(function (pais) {
    const nome = nomeDoPais(pais).toLowerCase();
    const passouBusca = nome.includes(textoBusca);
    const passouRegiao = regiao === '' || pais.region === regiao;
    return passouBusca && passouRegiao;
  });

  lista.sort(function (a, b) {
    return nomeDoPais(a).localeCompare(nomeDoPais(b));
  });

  if (lista.length === 0) {
    conteudo.innerHTML = '<p class="vazio">Nenhum país encontrado.</p>';
    return;
  }

  let html = '<div class="grid">';
  for (const pais of lista) {
    html += `
      <div class="card" onclick="mostrarDetalhes('${pais.cca3}')">
        <img src="${pais.flags.png}" alt="Bandeira de ${nomeDoPais(pais)}">
        <div class="card-info">
          <h2>${nomeDoPais(pais)}</h2>
          <p><strong>Capital:</strong> ${pais.capital ? pais.capital[0] : '-'}</p>
          <p><strong>Região:</strong> ${regioes[pais.region] || pais.region}</p>
          <p><strong>População:</strong> ${formatarPopulacao(pais.population)}</p>
        </div>
      </div>
    `;
  }
  html += '</div>';

  conteudo.innerHTML = html;
}

function mostrarDetalhes(codigo) {
  const pais = paises.find(function (p) {
    return p.cca3 === codigo;
  });

  if (!pais) {
    conteudo.innerHTML = '<p class="vazio">País não encontrado.</p>';
    return;
  }

  let idiomas = '-';
  if (pais.languages) {
    idiomas = Object.values(pais.languages).join(', ');
  }

  let moedas = '-';
  if (pais.currencies) {
    moedas = Object.values(pais.currencies).map(function (moeda) {
      return moeda.name + ' (' + moeda.symbol + ')';
    }).join(', ');
  }

  filtros.style.display = 'none';
  window.scrollTo(0, 0);

  conteudo.innerHTML = `
    <button class="voltar" onclick="mostrarLista()">← Voltar</button>
    <div class="detalhes">
      <img src="${pais.flags.png}" alt="Bandeira de ${nomeDoPais(pais)}">
      <div>
        <h2>${nomeDoPais(pais)}</h2>
        <p><strong>Nome oficial:</strong> ${pais.name.official}</p>
        <p><strong>Capital:</strong> ${pais.capital ? pais.capital.join(', ') : '-'}</p>
        <p><strong>Região:</strong> ${regioes[pais.region] || pais.region}</p>
        <p><strong>Sub-região:</strong> ${pais.subregion || '-'}</p>
        <p><strong>População:</strong> ${formatarPopulacao(pais.population)}</p>
        <p><strong>Idiomas:</strong> ${idiomas}</p>
        <p><strong>Moedas:</strong> ${moedas}</p>
      </div>
    </div>
  `;
}

campoBusca.addEventListener('input', mostrarLista);
selectRegiao.addEventListener('change', mostrarLista);

buscarPaises();
