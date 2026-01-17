// Elementos del DOM
const expressionDisplay = document.getElementById('expression');
const resultDisplay = document.getElementById('result');
const clearBtn = document.getElementById('clear');
const backspaceBtn = document.getElementById('backspace');
const equalsBtn = document.getElementById('equals');
const buttons = document.querySelectorAll('.btn[data-value]');

// Estado de la calculadora
let currentInput = '0';
let expression = '';
let shouldResetInput = false;

// Formatear número para mostrar
function formatNumber(num) {
    if (num === 'Error') return 'Error';
    
    const number = parseFloat(num);
    if (isNaN(number)) return '0';
    
    // Limitar decimales y formatear
    if (Math.abs(number) >= 1e10 || (Math.abs(number) < 1e-6 && number !== 0)) {
        return number.toExponential(4);
    }
    
    // Redondear a 10 decimales para evitar errores de punto flotante
    const rounded = Math.round(number * 1e10) / 1e10;
    const formatted = rounded.toString();
    
    // Agregar separadores de miles
    const parts = formatted.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    
    return parts.join('.');
}

// Actualizar display
function updateDisplay() {
    resultDisplay.textContent = formatNumber(currentInput);
    expressionDisplay.textContent = expression;
}

// Agregar valor al input
function appendValue(value) {
    if (shouldResetInput) {
        currentInput = '0';
        shouldResetInput = false;
    }
    
    // Manejar el punto decimal
    if (value === '.') {
        if (currentInput.includes('.')) return;
        currentInput += '.';
        updateDisplay();
        return;
    }
    
    // Manejar operadores
    if (['+', '-', '*', '/', '%'].includes(value)) {
        expression = currentInput + ' ' + getOperatorSymbol(value) + ' ';
        shouldResetInput = true;
        updateDisplay();
        return;
    }
    
    // Manejar números
    if (currentInput === '0' && value !== '.') {
        currentInput = value;
    } else if (currentInput.replace(/[^0-9]/g, '').length < 12) {
        currentInput += value;
    }
    
    updateDisplay();
}

// Obtener símbolo visual del operador
function getOperatorSymbol(op) {
    const symbols = {
        '+': '+',
        '-': '−',
        '*': '×',
        '/': '÷',
        '%': '%'
    };
    return symbols[op] || op;
}

// Obtener operador real desde símbolo
function getRealOperator(symbol) {
    const operators = {
        '+': '+',
        '−': '-',
        '×': '*',
        '÷': '/',
        '%': '%'
    };
    return operators[symbol] || symbol;
}

// Calcular resultado
function calculate() {
    if (!expression) return;
    
    try {
        // Extraer operador y primer número
        const parts = expression.trim().split(' ');
        if (parts.length < 2) return;
        
        const firstNum = parseFloat(parts[0].replace(/,/g, ''));
        const operator = getRealOperator(parts[1]);
        const secondNum = parseFloat(currentInput.replace(/,/g, ''));
        
        let result;
        
        switch (operator) {
            case '+':
                result = firstNum + secondNum;
                break;
            case '-':
                result = firstNum - secondNum;
                break;
            case '*':
                result = firstNum * secondNum;
                break;
            case '/':
                if (secondNum === 0) {
                    result = 'Error';
                } else {
                    result = firstNum / secondNum;
                }
                break;
            case '%':
                result = firstNum % secondNum;
                break;
            default:
                return;
        }
        
        // Actualizar expresión completa
        expressionDisplay.textContent = expression + formatNumber(currentInput) + ' =';
        
        // Mostrar resultado
        currentInput = result.toString();
        expression = '';
        shouldResetInput = true;
        
        resultDisplay.textContent = formatNumber(currentInput);
        
    } catch (error) {
        currentInput = 'Error';
        expression = '';
        updateDisplay();
    }
}

// Limpiar calculadora
function clear() {
    currentInput = '0';
    expression = '';
    shouldResetInput = false;
    updateDisplay();
}

// Borrar último carácter
function backspace() {
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
    updateDisplay();
}

// Event listeners para botones
buttons.forEach(button => {
    button.addEventListener('click', () => {
        appendValue(button.dataset.value);
    });
});

clearBtn.addEventListener('click', clear);
backspaceBtn.addEventListener('click', backspace);
equalsBtn.addEventListener('click', calculate);

// Soporte para teclado
document.addEventListener('keydown', (e) => {
    const key = e.key;
    
    // Prevenir comportamiento por defecto para teclas de calculadora
    if (['Enter', 'Escape', 'Backspace', '+', '-', '*', '/', '%', '.'].includes(key) || 
        (key >= '0' && key <= '9')) {
        e.preventDefault();
    }
    
    // Mapear teclas a acciones
    if (key >= '0' && key <= '9') {
        appendValue(key);
        highlightButton(`[data-value="${key}"]`);
    } else if (key === '.') {
        appendValue('.');
        highlightButton('[data-value="."]');
    } else if (key === '+') {
        appendValue('+');
        highlightButton('[data-value="+"]');
    } else if (key === '-') {
        appendValue('-');
        highlightButton('[data-value="-"]');
    } else if (key === '*') {
        appendValue('*');
        highlightButton('[data-value="*"]');
    } else if (key === '/') {
        appendValue('/');
        highlightButton('[data-value="/"]');
    } else if (key === '%') {
        appendValue('%');
        highlightButton('[data-value="%"]');
    } else if (key === 'Enter' || key === '=') {
        calculate();
        highlightButton('#equals');
    } else if (key === 'Escape' || key === 'c' || key === 'C') {
        clear();
        highlightButton('#clear');
    } else if (key === 'Backspace') {
        backspace();
        highlightButton('#backspace');
    }
});

// Resaltar botón al presionar tecla
function highlightButton(selector) {
    const button = document.querySelector(selector);
    if (button) {
        button.classList.add('pressed');
        setTimeout(() => {
            button.classList.remove('pressed');
        }, 100);
    }
}

// Inicializar display
updateDisplay();
