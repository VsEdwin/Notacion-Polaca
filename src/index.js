import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import SweetAlert2 from 'sweetalert2';

document.addEventListener('DOMContentLoaded', () => {
    const Swal = SweetAlert2;
    const polishInput = document.getElementById('polishInput');
    const infixOutput = document.getElementById('infixOutput');
    const resultOutput = document.getElementById('resultOutput');
    const saveButton = document.getElementById('saveButton');
    const viewButton = document.getElementById('viewButton');
    
    let savedExpressions = [];
    
    const isOperator = (token) => ['+', '-', '*', '/'].includes(token);
    
    let tokenIndex;
    let tokens;
    
    const parseExpression = () => {
        if (tokenIndex >= tokens.length) {
            throw new Error("Expresión incompleta: faltan operandos.");
        }
        
        const token = tokens[tokenIndex++];
        
        if (isOperator(token)) {
            const operand1 = parseExpression();
            const operand2 = parseExpression();
            
            let value;
            switch (token) {
                case '+': value = operand1.value + operand2.value; break;
                case '-': value = operand1.value - operand2.value; break;
                case '*': value = operand1.value * operand2.value; break;
                case '/':
                if (operand2.value === 0) {
                    throw new Error("División por cero.");
                }
                value = operand1.value / operand2.value;
                break;
            }
            
            return {
                infix: `( ${operand1.infix} ${token} ${operand2.infix} )`,
                value: value
            };
            
        } else {
            const value = parseFloat(token);
            if (isNaN(value)) {
                throw new Error(`Token inválido: "${token}" no es un número.`);
            }
            return {
                infix: token,
                value: value
            };
        }
    }
    
    polishInput.addEventListener('input', () => {
        const expression = polishInput.value.trim();
        
        if (expression === '') {
            infixOutput.value = '';
            resultOutput.value = '';
            return;
        }
        
        tokens = expression.split(/\s+/);
        tokenIndex = 0;
        
        try {
            const result = parseExpression();
            if (tokenIndex < tokens.length) {
                throw new Error("Expresión inválida: sobran operandos.");
            }
            
            infixOutput.value = result.infix;
            resultOutput.value = result.value;
            
        } catch (error) {
            infixOutput.value = 'Error';
            resultOutput.value = error.message;
        }
    });
    
    saveButton.addEventListener('click', () => {
        const expression = polishInput.value.trim();
        
        if (expression === '') {
            Swal.fire({
                icon: 'error',
                title: 'Entrada Vacía',
                text: 'No puedes guardar una expresión vacía.',
            });
            return;
        }
        
        savedExpressions.push(expression);
        
        Swal.fire({
            icon: 'success',
            title: '¡Guardado!',
            text: `Expresión "${expression}" almacenada.`,
            timer: 1500,
            showConfirmButton: false
        });
    });
    
    viewButton.addEventListener('click', () => {
        if (savedExpressions.length === 0) {
            Swal.fire('Vacío', 'Aún no has guardado ninguna expresión.', 'info');
            return;
        }
        
        const expressionList = savedExpressions.map(expr => `<li class='list-group-item'>${expr}</li>`).join('');
        
        Swal.fire({
            title: 'Expresiones Guardadas',
            html: `<ul class='list-group mt-3'>${expressionList}</ul>`,
            confirmButtonText: 'Cerrar'
        });
    });
    
});