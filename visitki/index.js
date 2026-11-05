let form = document.getElementById('visitka-form');

form.addEventListener('submit', function(event){
    event.preventDefault();

    let formData = new FormData(form);

    let data = Object.fromEntries(formData.entries());

    let form_phones = Object.fromEntries(Array.from(formData.entries()).filter(([name]) => name.includes('phone')));
    let visitka_phones = document.querySelectorAll('p[id*="phone"]');
    let phones = {};
    
    visitka_phones.forEach(input => {
        phones[input.id] = input;
    });
    console.log(phones);
    let visitka_office = document.getElementById('visit-office');
    let visitka_name = document.getElementById('visit-name');
    let visitka_work = document.getElementById('visit-work');
    let visitka_email = document.getElementById('visit-email');
    let visitka_adress = document.getElementById('visit-adress');
    
    visitka_office.textContent = data.office;
    visitka_name.textContent = data.name;
    visitka_work.textContent = data.job_title;
    visitka_email.textContent = data.email;
    visitka_adress.textContent = data.adress;

    visitka_name.style.color = data.name_color;
    visitka_work.style.color = data.text_color;
    
    for (let [name, value] of Object.entries(form_phones)) {
        if (!('visit-'+name in phones)) {
            let new_phone = document.createElement('p');
            new_phone.id = 'visit-'+name;
            new_phone.textContent = value;
            visitka_email.before(new_phone);
        }
        else{
            phones['visit-'+name].textContent = value;
        }
    }
    })

let add_phone = document.getElementById('add-phone');

add_phone.addEventListener('click', function(event){
    event.preventDefault();

    add_phone.value = +add_phone.value + 1;
    let phone_input = document.createElement('input');
    phone_input.type = 'tel';
    phone_input.name= 'phone-' + add_phone.value;
    phone_input.id = 'phone-' + add_phone.value;
    phone_input.placeholder = '8 (999) 123-45-67';

    add_phone.before(phone_input);
});

let change_size = function(elem, id_to_change){
    let elem_to_change = document.getElementById(id_to_change);
    elem_to_change.style.fontSize = elem.value;
    
    elem.closest('.option-group').querySelectorAll('.option').forEach(btn => btn.classList.remove('is-active'));

    elem.classList.add('is-active');

};

let change_align = function(elem, id_to_change){
    let elem_to_change = document.getElementById(id_to_change);
    elem_to_change.style.textAlign = elem.value;
    
    elem.closest('.option-group').querySelectorAll('.option').forEach(btn => btn.classList.remove('is-active'));

    elem.classList.add('is-active');

};

let change_visible =function(elem, id_to_change){
    let elem_to_change = document.getElementById(id_to_change);
elem_to_change.style.visibility = elem.checked ? 'visible' : 'hidden';
};