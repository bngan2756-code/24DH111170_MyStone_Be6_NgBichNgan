let header = document.querySelector('#header');
window.addEventListener('scroll', () => {
    if (window.scrollY > 70) {
        header.classList.add('scroll');
    } else {
        header.classList.remove('scroll');
    }
})

let userAction = document.querySelector('.user__actions');
let actionList = document.querySelector('.action__list');
userAction.addEventListener('click', () => {
    actionList.classList.toggle('show');
});