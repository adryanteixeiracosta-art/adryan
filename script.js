// ==========================================
// 1. CONTROLES GERAIS DA PÁGINA (MODO ESCURO, FONTE, VOZ, YOUTUBE)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const btnModoEscuro = document.getElementById('btnModoEscuro');
    const btnAumentarFonte = document.getElementById('btnAumentarFonte');
    const btnDiminuirFonte = document.getElementById('btnDiminuirFonte');
    const btnLeituraVoz = document.getElementById('btnLeituraVoz');
    const body = document.body;
    const textoConteudo = document.getElementById('textoConteudo');

    // Modo Escuro Gótico
    if (localStorage.getItem('modoEscuroAtivo') === 'true') {
        body.classList.add('modo-escuro');
        if (btnModoEscuro) btnModoEscuro.textContent = 'Modo Comum 🕯️';
    }

    if (btnModoEscuro) {
        btnModoEscuro.addEventListener('click', () => {
            body.classList.toggle('modo-escuro');
            const estaEscuro = body.classList.contains('modo-escuro');
            localStorage.setItem('modoEscuroAtivo', estaEscuro);
            btnModoEscuro.textContent = estaEscuro ? 'Modo Comum 🕯️' : 'Alternar Modo Gótico ⚰️';
        });
    }

    // Tamanho de Fonte
    let tamanhoFonteAtual = 18;

    function atualizarTamanhoFonte() {
        if (!textoConteudo) return;
        textoConteudo.style.fontSize = `${tamanhoFonteAtual}px`;
        const elementosInternos = textoConteudo.querySelectorAll('p, h2, h3, strong, span, a');
        elementosInternos.forEach(elemento => {
            if (elemento.tagName === 'H2') {
                elemento.style.fontSize = `${tamanhoFonteAtual + 6}px`;
            } else if (elemento.tagName === 'H3') {
                elemento.style.fontSize = `${tamanhoFonteAtual + 3}px`;
            } else {
                elemento.style.fontSize = `${tamanhoFonteAtual}px`;
            }
        });
    }

    if (btnAumentarFonte) {
        btnAumentarFonte.addEventListener('click', () => {
            if (tamanhoFonteAtual < 28) {
                tamanhoFonteAtual += 2;
                atualizarTamanhoFonte();
            }
        });
    }

    if (btnDiminuirFonte) {
        btnDiminuirFonte.addEventListener('click', () => {
            if (tamanhoFonteAtual > 14) {
                tamanhoFonteAtual -= 2;
                atualizarTamanhoFonte();
            }
        });
    }

    // Síntese de Voz
    let executandoLeitura = false;
    let sinteseVoz;

    function pausarVideosYouTube() {
        const iframes = document.querySelectorAll('iframe[src*="youtube"]');
        iframes.forEach(iframe => {
            iframe.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
        });
    }

    if (btnLeituraVoz) {
        btnLeituraVoz.addEventListener('click', () => {
            if (executandoLeitura) {
                window.speechSynthesis.cancel();
                btnLeituraVoz.textContent = 'Ouvir Texto 🔊';
                executandoLeitura = false;
                return;
            }

            pausarVideosYouTube();
            const textoParaLer = textoConteudo ? textoConteudo.innerText : '';

            if (textoParaLer.trim() !== '') {
                sinteseVoz = new SpeechSynthesisUtterance(textoParaLer);
                sinteseVoz.lang = 'pt-BR';
                sinteseVoz.rate = 0.9;

                sinteseVoz.onend = () => {
                    btnLeituraVoz.textContent = 'Ouvir Texto 🔊';
                    executandoLeitura = false;
                };

                window.speechSynthesis.speak(sinteseVoz);
                btnLeituraVoz.textContent = 'Parar Leitura ⏹️';
                executandoLeitura = true;
            }
        });
    }

    // Players do YouTube
    const iframesYouTube = document.querySelectorAll('.video-responsivo iframe');
    iframesYouTube.forEach(iframe => {
        iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        iframe.setAttribute('loading', 'lazy');
        let src = iframe.getAttribute('src');
        if (src && src.includes('youtube') && !src.includes('enablejsapi=1')) {
            const separador = src.includes('?') ? '&' : '?';
            iframe.setAttribute('src', `${src}${separador}enablejsapi=1`);
        }
    });

    // ==========================================
    // INICIALIZAÇÃO AUTOMÁTICA DO QUIZ
    // ==========================================
    if (document.getElementById('quiz-opcoes') || document.getElementById('quiz-tela')) {
        iniciarCategoriaQuiz('geral', null);
    }
});

// ==========================================
// 2. BANCO DE PERGUNTAS DO QUIZ (3 CATEGORIAS)
// ==========================================
const bancoDeQuizzes = {
    geral: {
        titulo: "Desafio Geral de Mystic Falls",
        descricao: "Prove que você lembra dos detalhes das 8 temporadas, feitiços, duplicatas e reviravoltas da série.",
        nivel: "Nível: Morador de Mystic Falls",
        perguntas: [
            {
                pergunta: "Em que ano Damon e Stefan Salvatore foram transformados em vampiros?",
                opcoes: ["1864", "1850", "1920", "1790"],
                correta: 0,
                explicacao: "Eles foram transformados em 1864 após serem baleados pelo próprio pai ao tentarem resgatar Katherine Pierce."
            },
            {
                pergunta: "Qual erva enfraquece vampiros e impede que sejam hipnotizados?",
                opcoes: ["Acônito (Wolfsbane)", "Verbena", "Sálvia Branca", "Beladona"],
                correta: 1,
                explicacao: "A Verbena queima a pele dos vampiros e protege humanos contra a compulsão mental."
            },
            {
                pergunta: "Quem transformou Caroline Forbes em vampira?",
                opcoes: ["Damon Salvatore", "Stefan Salvatore", "Katherine Pierce", "Klaus Mikaelson"],
                correta: 2,
                explicacao: "Katherine sufocou Caroline no hospital enquanto ela tinha o sangue de Damon no organismo."
            },
            {
                pergunta: "Qual era o nome da duplicata original de quem Elena e Katherine descendem?",
                opcoes: ["Tatia", "Amara", "Qetsiyah", "Sybil"],
                correta: 1,
                explicacao: "Amara era a serva de Qetsiyah e a primeira mulher imortal do mundo, dando origem à linhagem de duplicatas."
            },
            {
                pergunta: "Quem criou o 'Outro Lado' (dimensão purgatório para seres sobrenaturais)?",
                opcoes: ["Esther Mikaelson", "Dahlia", "Qetsiyah", "Bonnie Bennett"],
                correta: 2,
                explicacao: "Qetsiyah criou o Outro Lado há mais de 2.000 anos para prender Silas eternamente longe de Amara."
            },
            {
                pergunta: "No episódio final da 8ª temporada, quem se sacrifica para destruir o Fogo do Inferno?",
                opcoes: ["Damon Salvatore", "Stefan Salvatore", "Enzo St. John", "Matt Donovan"],
                correta: 1,
                explicacao: "Stefan já humano injeta a cura em Damon e segura Katherine nas chamas do Inferno para salvar Mystic Falls."
            }
        ]
    },
    personalidade: {
        titulo: "Quem é Você em Mystic Falls?",
        descricao: "Descubra qual personagem tem a personalidade mais parecida com a sua nas situações de crise!",
        nivel: "Nível: Análise de Personalidade",
        perguntas: [
            {
                pergunta: "Quando alguém que você ama está em perigo, qual é a sua reação imediata?",
                opcoes: [
                    "Faço qualquer coisa, mesmo que todos me odeiem por isso.",
                    "Elaboro um plano cuidadoso tentando não ferir inocentes.",
                    "Uso meus conhecimentos e habilidades para proteger o grupo, mesmo que me custe muito.",
                    "Assumo o controle da situação e organizo tudo com eficiência."
                ],
                correta: 0,
                explicacao: "Agir por impulso e aceitar o papel de 'vilão' para salvar quem ama é a marca registrada de Damon Salvatore!"
            },
            {
                pergunta: "Como você lida com seus próprios erros do passado?",
                opcoes: [
                    "Uso sarcasmo e humor ácido para esconder a culpa.",
                    "Carrego um peso enorme na consciência e busco redenção diária.",
                    "Aprendo com eles e sigo em frente com otimismo e determinação.",
                    "Transformo a dor em força para ninguém mais me controlar."
                ],
                correta: 1,
                explicacao: "Stefan Salvatore é definido por sua constante busca por redenção e autocontrole."
            },
            {
                pergunta: "Qual dessas frases mais combina com a sua visão de mundo?",
                opcoes: [
                    "“Quando você perde alguém, ele fica com você para sempre.”",
                    "“Eu não vou pedir desculpas por quem eu sou.”",
                    "“Sempre e para sempre.”",
                    "“Eu sou a pessoa que resolve os problemas.”"
                ],
                correta: 3,
                explicacao: "Caroline Forbes sempre assume a liderança, organiza tudo e encontra soluções quando o caos acontece."
            },
            {
                pergunta: "Em um grupo de amigos, qual é o seu papel natural?",
                opcoes: [
                    "O coração do grupo, sempre ouvindo e apoiando a todos.",
                    "O estrategista leal que se sacrifica pelo bem maior.",
                    "O imprevisível que quebra as regras para resolver o problema rápido.",
                    "O protetor intenso que não deixa ninguém mexer com os seus."
                ],
                correta: 1,
                explicacao: "Bonnie Bennett é o pilar de lealdade e sacrifício que salvou Mystic Falls inúmeras vezes."
            },
            {
                pergunta: "Se você tivesse um poder sobrenatural, qual escolheria?",
                opcoes: [
                    "Magia ancestral ligada à natureza.",
                    "Hipnose e controle mental.",
                    "Força invencível e imortalidade absoluta.",
                    "Sentidos aguçados e velocidade sobre-humana."
                ],
                correta: 0,
                explicacao: "A magia da linhagem Bennett é uma das forças mais poderosas e versáteis de todo o universo da série."
            },
            {
                pergunta: "O que mais te motiva a seguir em frente?",
                opcoes: [
                    "A lealdade à minha família e ao meu legado.",
                    "O amor intenso e as conexões verdadeiras.",
                    "Superar meus próprios limites e provar meu valor.",
                    "Proteger os inocentes e fazer o que é certo."
                ],
                correta: 1,
                explicacao: "A empatia e a capacidade de amar profundamente são o que definem Elena Gilbert."
            }
        ]
    },
    originais: {
        titulo: "Os Originais & Mitologia Sobrenatural",
        descricao: "Teste seus conhecimentos sobre a família Mikaelson, lobisomens, híbridos e artefatos antigos.",
        nivel: "Nível: Vampiro Original",
        perguntas: [
            {
                pergunta: "Qual arma é capaz de matar definitivamente um Vampiro Original?",
                opcoes: [
                    "Qualquer estaca de madeira comum",
                    "A Estaca de Carvalho Branco",
                    "Uma adaga de prata simples",
                    "Luz solar direta sem anel"
                ],
                correta: 1,
                explicacao: "Apenas a madeira do Carvalho Branco — a árvore usada no feitiço de imortalidade — pode matar um Original."
            },
            {
                pergunta: "Por que Klaus Mikaelson precisou quebrar a Maldição do Sol e da Lua?",
                opcoes: [
                    "Para poder andar à luz do dia sem anel",
                    "Para despertar seu lado lobisomem adormecido e se tornar um Híbrido",
                    "Para recuperar sua magia de bruxo",
                    "Para derrotar seu pai Mikael"
                ],
                correta: 1,
                explicacao: "Sua mãe Esther selou seu lado lobisomem para esconder o caso que teve com um lobisomem."
            },
            {
                pergunta: "Qual é o lema clássico da família Mikaelson?",
                opcoes: [
                    "Sangue acima de tudo",
                    "Sempre e para sempre (Always and Forever)",
                    "Unidos na eternidade",
                    "Nunca perdoe, nunca esqueça"
                ],
                correta: 1,
                explicacao: "Elijah, Klaus e Rebekah juraram 'Sempre e para sempre' há mais de mil anos."
            },
            {
                pergunta: "Como um lobisomem ativa sua maldição pela primeira vez?",
                opcoes: [
                    "Sendo mordido por outro lobisomem na lua cheia",
                    "Tirando uma vida humana (mesmo por acidente)",
                    "Bebendo sangue de vampiro",
                    "Através de um feitiço de lua de sangue"
                ],
                correta: 1,
                explicacao: "O gene de lobisomem só é ativado quando a pessoa causa a morte de um ser humano."
            },
            {
                pergunta: "O que acontece quando um lobisomem morde um vampiro comum?",
                opcoes: [
                    "Nada, vampiros são imunes",
                    "O vampiro perde a memória",
                    "A mordida é fatal, causando alucinações e morte lenta (exceto com o sangue de Klaus)",
                    "O vampiro se transforma em híbrido"
                ],
                correta: 2,
                explicacao: "O veneno de lobisomem é letal para vampiros, e o sangue de Klaus é a única cura conhecida."
            },
            {
                pergunta: "Quem foi o vampiro caçador de vampiros que perseguia os próprios filhos?",
                opcoes: ["Alaric Saltzman", "Mikael", "Connor Jordan", "Rayna Cruz"],
                correta: 1,
                explicacao: "Mikael, o patriarca dos Originais, alimentava-se apenas de sangue de vampiro e caçou Klaus por séculos."
            }
        ]
    }
};

// ==========================================
// 3. CONTROLE DO QUIZ
// ==========================================
let categoriaAtual = 'geral';
let indicePergunta = 0;
let pontuacao = 0;
let respondeu = false;

function iniciarCategoriaQuiz(categoria, botaoClicado) {
    if (!bancoDeQuizzes[categoria]) {
        console.error(`Categoria "${categoria}" não encontrada.`);
        return;
    }

    categoriaAtual = categoria;
    indicePergunta = 0;
    pontuacao = 0;

    if (botaoClicado) {
        document.querySelectorAll('.menu-abas .aba-btn').forEach(btn => btn.classList.remove('ativa'));
        botaoClicado.classList.add('ativa');
    }

    const dados = bancoDeQuizzes[categoriaAtual];

    const elTitulo = document.getElementById('quiz-titulo-categoria');
    const elDescricao = document.getElementById('quiz-descricao-categoria');
    const elDificuldade = document.getElementById('quiz-dificuldade');
    const elResultado = document.getElementById('quiz-resultado');
    const elTela = document.getElementById('quiz-tela');

    if (elTitulo) elTitulo.textContent = dados.titulo;
    if (elDescricao) elDescricao.textContent = dados.descricao;
    if (elDificuldade) elDificuldade.textContent = dados.nivel;
    if (elResultado) elResultado.style.display = 'none';
    if (elTela) elTela.style.display = 'block';

    atualizarPlacar();
    carregarPergunta();
}

function carregarPergunta() {
    respondeu = false;
    const dados = bancoDeQuizzes[categoriaAtual];
    const questao = dados.perguntas[indicePergunta];

    const elProgresso = document.getElementById('quiz-progresso');
    const elPergunta = document.getElementById('quiz-pergunta');
    const feedback = document.getElementById('quiz-feedback');
    const btnProxima = document.getElementById('btn-proxima');
    const containerOpcoes = document.getElementById('quiz-opcoes');

    if (!containerOpcoes || !elPergunta) {
        console.warn('Elementos #quiz-pergunta ou #quiz-opcoes não encontrados no HTML.');
        return;
    }

    if (elProgresso) {
        elProgresso.textContent = `Pergunta ${indicePergunta + 1} de ${dados.perguntas.length}`;
    }

    elPergunta.textContent = questao.pergunta;

    if (feedback) {
        feedback.textContent = '';
        feedback.className = 'feedback';
        feedback.style.color = '';
    }

    if (btnProxima) {
        btnProxima.style.display = 'none';
    }

    containerOpcoes.innerHTML = '';

    questao.opcoes.forEach((opcao, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-opcao-quiz';
        btn.textContent = opcao;
        btn.addEventListener('click', () => verificarResposta(index, btn));
        containerOpcoes.appendChild(btn);
    });
}

function verificarResposta(indiceEscolhido, botaoEscolhido) {
    if (respondeu) return;
    respondeu = true;

    const dados = bancoDeQuizzes[categoriaAtual];
    const questao = dados.perguntas[indicePergunta];
    const botoes = document.querySelectorAll('#quiz-opcoes button');
    const feedback = document.getElementById('quiz-feedback');

    botoes.forEach((btn, idx) => {
        btn.disabled = true;
        if (idx === questao.correta) {
            btn.classList.add('correta');
            btn.style.backgroundColor = '#1b5e20';
            btn.style.color = '#ffffff';
            btn.style.borderColor = '#4caf50';
        }
    });

    if (indiceEscolhido === questao.correta) {
        pontuacao++;
        atualizarPlacar();
        if (feedback) {
            feedback.classList.add('acerto');
            feedback.style.color = '#66bb6a';
            feedback.textContent = `✔ Correto! ${questao.explicacao}`;
        }
    } else {
        botaoEscolhido.classList.add('incorreta');
        botaoEscolhido.style.backgroundColor = '#7f0000';
        botaoEscolhido.style.color = '#ffffff';
        botaoEscolhido.style.borderColor = '#ff5252';
        if (feedback) {
            feedback.classList.add('erro');
            feedback.style.color = '#ff8a80';
            feedback.textContent = `✘ Não foi dessa vez! ${questao.explicacao}`;
        }
    }

    const btnProxima = document.getElementById('btn-proxima');
    if (btnProxima) {
        btnProxima.textContent = (indicePergunta < dados.perguntas.length - 1)
            ? 'Próxima Pergunta ➔'
            : 'Ver Resultado Final 🏆';
        btnProxima.style.display = 'inline-block';
    }
}

function proximaPergunta() {
    const dados = bancoDeQuizzes[categoriaAtual];
    indicePergunta++;

    if (indicePergunta < dados.perguntas.length) {
        carregarPergunta();
    } else {
        mostrarResultado();
    }
}

function atualizarPlacar() {
    const elPlacar = document.getElementById('quiz-placar');
    if (elPlacar) {
        elPlacar.textContent = `Pontuação: ${pontuacao}`;
    }
}

function mostrarResultado() {
    const dados = bancoDeQuizzes[categoriaAtual];
    const total = dados.perguntas.length;

    const elTela = document.getElementById('quiz-tela');
    const elResultado = document.getElementById('quiz-resultado');
    const elPontuacao = document.getElementById('resultado-pontuacao');
    const tituloEl = document.getElementById('resultado-titulo');
    const msgEl = document.getElementById('resultado-mensagem');

    if (elTela) elTela.style.display = 'none';
    if (elResultado) elResultado.style.display = 'block';
    if (elPontuacao) elPontuacao.textContent = `Você acertou ${pontuacao} de ${total} perguntas!`;

    if (tituloEl && msgEl) {
        if (pontuacao === total) {
            tituloEl.textContent = "👑 Vampiro Original Mikaelson!";
            msgEl.textContent = "“Impecável! Nem a compulsão de um Original conseguiria apagar suas memórias de Mystic Falls.”";
        } else if (pontuacao >= total * 0.6) {
            tituloEl.textContent = "🧛 Vampiro Veterano de Mystic Falls!";
            msgEl.textContent = "“Muito bem! Você sobreviveria facilmente aos bailes dos Fundadores e às armadilhas de Katherine.”";
        } else {
            tituloEl.textContent = "🩸 Humano sem Verbena!";
            msgEl.textContent = "“Cuidado ao andar à noite em Mystic Falls... parece que você precisa maratonar a série novamente!”";
        }
    }
}

function reiniciarQuiz() {
    iniciarCategoriaQuiz(categoriaAtual, null);
}

// Garante acesso global para atributos onclick="" no HTML
window.iniciarCategoriaQuiz = iniciarCategoriaQuiz;
window.proximaPergunta = proximaPergunta;
window.reiniciarQuiz = reiniciarQuiz;