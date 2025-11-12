let changeForms = document.querySelectorAll('.login-signup__container .change__form');
let containerLoginSignup = document.querySelector('.login-signup__container');
let formSignUps = document.querySelectorAll('.sigup form');
let btnSignUp = document.querySelectorAll('.sigup form button');

changeForms.forEach((changeForm) => {
    changeForm.addEventListener('click', () => {
        containerLoginSignup.classList.toggle('left__active');
        if(formSignUps[1].classList.contains('active')) {
            formSignUps[1].classList.remove('active');
            formSignUps[0].classList.add('active');
        }
    })
})

btnSignUp.forEach((btn, index) => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        if(index+1 < formSignUps.length) {
            formSignUps[index+1].classList.add('active');
            formSignUps[index].classList.remove('active');
        }else{
            formSignUps[index].classList.remove('active');
            formSignUps[index-1].classList.add('active');
        }
    });
});

let inputCode = document.querySelectorAll('.code__input input');
inputCode.forEach((input, index) => {
    input.addEventListener('keyup', () => {
        let valueInput = input.value;
        if(!parseInt(valueInput)) {
            input.value = '';
            return
        }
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