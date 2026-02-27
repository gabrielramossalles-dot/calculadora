let display = document.getElementById('display');
let memoriaDisplay = document.getElementById('memoriaDisplay');
let expressao = '';
let modo = 'normal'; // 'normal' ou 'cientifica'
let memoria = 0;
let podeInserirNegativo = true;

// Inicialização
window.onload = function() {
    atualizarDisplay('0');
    alternarModo('normal');
};

function atualizarDisplay(valor) {
    display.value = valor;
}

function atualizarMemoria() {
    memoriaDisplay.textContent = `Memória: ${memoria}`;
}

function inserirNumero(numero) {
    if (expressao === '0' || expressao === '') {
        expressao = numero;
    } else {
        expressao += numero;
    }
    podeInserirNegativo = false;
    atualizarDisplay(expressao);
}

function inserirOperador(operador) {
    if (operador === '%') {
        calcularPorcentagem();
    } else if (operador === '-' && podeInserirNegativo) {
        if (expressao === '' || expressao === '0' || isOperador(expressao.slice(-1)) || expressao.slice(-1) === '(') {
            expressao += '-';
            atualizarDisplay(expressao);
        }
    } else if (expressao.length > 0 && !isOperador(expressao.slice(-1)) && expressao.slice(-1) !== '(') {
        expressao += operador;
        podeInserirNegativo = true;
        atualizarDisplay(expressao);
    }
}

function inserirFuncao(funcao) {
    switch(funcao) {
        case 'π':
            expressao += Math.PI.toString();
            break;
        case 'e':
            expressao += Math.E.toString();
            break;
        case '!':
            calcularFatorial();
            return;
        case '^':
            expressao += '^';
            break;
        case 'sin(':
        case 'cos(':
        case 'tan(':
        case 'log(':
        case 'ln(':
        case 'sqrt(':
            expressao += funcao;
            break;
        default:
            expressao += funcao;
    }
    atualizarDisplay(expressao);
}

function inserirPonto() {
    let ultimoNumero = expressao.split(/[\+\-\*\/%\(\)\^]/).pop();
    if (!ultimoNumero.includes('.') && ultimoNumero.length > 0) {
        expressao += '.';
        atualizarDisplay(expressao);
    } else if (expressao === '' || isOperador(expressao.slice(-1)) || expressao.slice(-1) === '(') {
        expressao += '0.';
        atualizarDisplay(expressao);
    }
    podeInserirNegativo = false;
}

function isOperador(char) {
    return ['+', '-', '*', '/', '%', '^'].includes(char);
}

function limpar() {
    expressao = '';
    podeInserirNegativo = true;
    atualizarDisplay('0');
}

function apagar() {
    if (expressao.length > 0) {
        // Verificar se está apagando uma função completa
        if (expressao.endsWith('sin(') || expressao.endsWith('cos(') || 
            expressao.endsWith('tan(') || expressao.endsWith('log(') || 
            expressao.endsWith('ln(') || expressao.endsWith('sqrt(')) {
            expressao = expressao.slice(0, -4);
        } else {
            expressao = expressao.slice(0, -1);
        }
        
        if (expressao === '') {
            atualizarDisplay('0');
            podeInserirNegativo = true;
        } else {
            atualizarDisplay(expressao);
            podeInserirNegativo = isOperador(expressao.slice(-1)) || expressao.slice(-1) === '(';
        }
    }
}

function calcular() {
    if (expressao === '' || expressao === '0') return;
    
    try {
        let expressaoCalculo = expressao
            .replace(/÷/g, '/')
            .replace(/×/g, '*')
            .replace(/\^/g, '**');
        
        // Processar funções trigonométricas e logarítmicas
        expressaoCalculo = processarFuncoes(expressaoCalculo);
        
        // Processar porcentagens
        expressaoCalculo = processarPorcentagem(expressaoCalculo);
        
        // Avaliar a expressão
        let resultado = eval(expressaoCalculo);
        
        if (isNaN(resultado) || !isFinite(resultado)) {
            throw new Error('Resultado inválido');
        }
        
        resultado = Math.round(resultado * 1000000) / 1000000;
        expressao = resultado.toString();
        podeInserirNegativo = false;
        atualizarDisplay(expressao);
    } catch (error) {
        atualizarDisplay('Erro');
        console.error(error);
        expressao = '';
        podeInserirNegativo = true;
    }
}

function processarFuncoes(expr) {
    // Processar funções trigonométricas (em radianos)
    // Usando uma abordagem mais robusta com regex global
    expr = expr.replace(/sin\(([^)]+)\)/g, function(match, p1) {
        return 'Math.sin(' + p1 + ')';
    });
    
    expr = expr.replace(/cos\(([^)]+)\)/g, function(match, p1) {
        return 'Math.cos(' + p1 + ')';
    });
    
    expr = expr.replace(/tan\(([^)]+)\)/g, function(match, p1) {
        return 'Math.tan(' + p1 + ')';
    });
    
    expr = expr.replace(/log\(([^)]+)\)/g, function(match, p1) {
        return 'Math.log10(' + p1 + ')';
    });
    
    expr = expr.replace(/ln\(([^)]+)\)/g, function(match, p1) {
        return 'Math.log(' + p1 + ')';
    });
    
    expr = expr.replace(/sqrt\(([^)]+)\)/g, function(match, p1) {
        return 'Math.sqrt(' + p1 + ')';
    });
    
    return expr;
}

function processarPorcentagem(expr) {
    let partes = expr.split(/([+\-*/])/);
    
    for (let i = 0; i < partes.length; i++) {
        if (partes[i].includes('%')) {
            let numeroPorcento = parseFloat(partes[i].replace('%', ''));
            
            if (i > 0 && ['+', '-', '*', '/'].includes(partes[i-1])) {
                for (let j = i-2; j >= 0; j--) {
                    if (j === 0 || ['+', '-', '*', '/'].includes(partes[j-1])) {
                        let numeroAnterior = parseFloat(partes[j]);
                        
                        if (partes[i-1] === '+' || partes[i-1] === '-') {
                            partes[i] = (numeroAnterior * numeroPorcento / 100).toString();
                        } else if (partes[i-1] === '*') {
                            partes[i] = (numeroPorcento / 100).toString();
                        } else if (partes[i-1] === '/') {
                            partes[i] = (numeroPorcento / 100).toString();
                        }
                        break;
                    }
                }
            } else {
                partes[i] = (numeroPorcento / 100).toString();
            }
        }
    }
    
    return partes.join('');
}

function calcularPorcentagem() {
    if (expressao === '' || expressao === '0') return;
    
    if (!isOperador(expressao.slice(-1)) && expressao.slice(-1) !== '(') {
        expressao += '%';
        podeInserirNegativo = false;
        atualizarDisplay(expressao);
    }
}

function calcularFatorial() {
    if (expressao === '' || expressao === '0') return;
    
    // Encontrar o último número na expressão
    let match = expressao.match(/(\d+)(?!.*\d)/);
    if (match) {
        let n = parseInt(match[1]);
        if (n >= 0 && n <= 170) {
            let resultado = 1;
            for (let i = 2; i <= n; i++) {
                resultado *= i;
            }
            expressao = expressao.replace(/(\d+)(?!.*\d)/, resultado.toString());
            atualizarDisplay(expressao);
        } else {
            atualizarDisplay('Erro: Nº muito grande');
        }
    }
}

function alternarSinal() {
    if (expressao === '' || expressao === '0') return;
    
    let partes = expressao.split(/([+\-*/%()^])/);
    let ultimoIndice = partes.length - 1;
    
    while (ultimoIndice >= 0 && (partes[ultimoIndice] === '' || isOperador(partes[ultimoIndice]) || partes[ultimoIndice] === '(' || partes[ultimoIndice] === ')')) {
        ultimoIndice--;
    }
    
    if (ultimoIndice >= 0) {
        let numero = partes[ultimoIndice];
        
        if (numero.startsWith('-')) {
            partes[ultimoIndice] = numero.substring(1);
        } else {
            partes[ultimoIndice] = '-' + numero;
        }
        
        expressao = partes.join('');
        atualizarDisplay(expressao);
    }
}

// Funções de memória
function memoriaSalvar() {
    if (expressao !== '' && expressao !== '0') {
        memoria = parseFloat(expressao) || 0;
        atualizarMemoria();
    }
}

function memoriaRecuperar() {
    if (memoria !== 0) {
        if (expressao === '' || expressao === '0') {
            expressao = memoria.toString();
        } else {
            expressao += memoria.toString();
        }
        atualizarDisplay(expressao);
    }
}

function memoriaLimpar() {
    memoria = 0;
    atualizarMemoria();
}

function memoriaSomar() {
    if (expressao !== '' && expressao !== '0') {
        memoria += parseFloat(expressao) || 0;
        atualizarMemoria();
    }
}

function memoriaSubtrair() {
    if (expressao !== '' && expressao !== '0') {
        memoria -= parseFloat(expressao) || 0;
        atualizarMemoria();
    }
}

// Alternar entre modos
function alternarModo(novoModo) {
    modo = novoModo;
    let btnNormal = document.getElementById('btnNormal');
    let btnCientifica = document.getElementById('btnCientifica');
    let botoesCientifica = document.getElementById('cientificaBotoes');
    
    if (modo === 'cientifica') {
        btnNormal.classList.remove('ativo');
        btnCientifica.classList.add('ativo');
        botoesCientifica.style.display = 'grid';
    } else {
        btnNormal.classList.add('ativo');
        btnCientifica.classList.remove('ativo');
        botoesCientifica.style.display = 'none';
    }
}

// Suporte para teclado
document.addEventListener('keydown', function(event) {
    const tecla = event.key;
    
    if (tecla >= '0' && tecla <= '9') {
        inserirNumero(tecla);
    } else if (tecla === '.') {
        inserirPonto();
    } else if (tecla === '+' || tecla === '-' || tecla === '*' || tecla === '/') {
        inserirOperador(tecla);
    } else if (tecla === '%') {
        inserirOperador('%');
    } else if (tecla === '^') {
        inserirFuncao('^');
    } else if (tecla === '(' || tecla === ')') {
        inserirFuncao(tecla);
    } else if (tecla === 'Enter' || tecla === '=') {
        calcular();
        event.preventDefault();
    } else if (tecla === 'Escape') {
        limpar();
    } else if (tecla === 'Backspace') {
        apagar();
        event.preventDefault();
    } else if (tecla === 'n' || tecla === 'N') {
        alternarSinal();
    }
});