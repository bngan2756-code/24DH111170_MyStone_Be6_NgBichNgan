let buttonSteps = document.querySelectorAll('.input__step button');
let inputSteps = document.querySelectorAll('.input__step');
let progressSteps = document.querySelectorAll('.step__group');
let progressBar = document.querySelector('.step__progress-bar');
let currentStep = 1;
function handleStep() {
    currentStep++;
    if (currentStep > inputSteps.length) {
        currentStep = 1;
    }
    progressSteps.forEach((item, index) => {
        index < currentStep ? item.classList.add('active') : item.classList.remove('active');
    })
    inputSteps.forEach((item, index) => {
        index == currentStep - 1 ? item.classList.add('active') : item.classList.remove('active');
    })
    progressBar.style.width = `${(currentStep - 1) / (progressSteps.length - 1) * 100}%`;
}

buttonSteps.forEach((button) => {
    button.addEventListener('click', (e) => {
        e.preventDefault();
        handleStep();
    })
})

let inputCode = document.querySelectorAll('.code__input input');
inputCode.forEach((input, index) => {
    input.addEventListener('keyup', () => {
        let valueInput = input.value;
        if (valueInput.length > 1) {
            input.value = valueInput[valueInput.length - 1];
            return
        }
        if (input.value && index < inputCode.length - 1) {
            inputCode[index + 1].removeAttribute('disabled');
            inputCode[index + 1].focus();
        }
    })
})