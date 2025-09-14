document.addEventListener('DOMContentLoaded', () =>{
    const tabBtns = document.querySelectorAll('.tab-btn');
    const authForm = document.querySelectorAll('.auth-form');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');

            //update active tab button

            //active thiyen kena remove karal click krn kena active krnwa
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            //show form
            authForm.forEach(form => {
                form.classList.remove('active');
                if(form.getAttribute('data-tab')===tabId){
                    form.classList.add('active')
                }
            });
        });
    });
});