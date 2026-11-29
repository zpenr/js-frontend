(function() {

        const li = document.createElement('li');
        li.className = 'todo-list__item';
        li.textContent = '';
        li.is_active = true;
        let pass_chck = document.createElement('input');
        pass_chck.type = 'checkbox';
        pass_chck.classList.add('todo-list__item__pass');
        pass_chck.name = 'pass';
        li.append(pass_chck);
        let task_name = document.createElement('p');
        task_name.classList.add('todo-list__item__name');
        li.append(task_name)
        let btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = 'edit';
        btn.classList.add('todo-list__item__editbtn');
        li.append(btn);
        let del_btn = document.createElement('button');
        del_btn.type = 'button';
        del_btn.classList.add('todo-list__item__delbtn');
        del_btn.textContent = 'delete';
        li.append(del_btn);
        

        let todoAppDiv = document.querySelector('.todo-app');

        let btns = todoAppDiv.querySelectorAll('.todo-list__item');

        let appFrom = document.querySelector('.todo-app__form form');

        let formPanel = document.querySelector('.todo-app__form');

        let sbmtBtn = appFrom.querySelector('button[type=submit]');

        let set_priority = function(elem, on){
            let priority = elem.querySelector('.todo-list__item__priority');
            if (on && !priority) {
                priority = document.createElement('span');
                priority.textContent = '⚡';
                priority.classList.add('todo-list__item__priority');
                elem.prepend(priority);
            } else if (!on && priority) {
                priority.remove();
            }
        };

        let pass_chck_func = function(elem){
            elem.addEventListener('change', function(event){
                let item = elem.parentElement;
                let editBtn = item.querySelector('.todo-list__item__editbtn');

                if (elem.checked) {
                    item.classList.add('todo-list__item_done');
                    item.is_active = false;
                } else {
                    item.classList.remove('todo-list__item_done');
                    item.is_active = true;
                }

                editBtn.disabled = elem.checked;

            });
        }
        let edit_btn_func = function(elem){
            elem.addEventListener('click', function(event){
                if (elem.parentElement.is_active){
                formPanel.classList.remove('invisible');
                sbmtBtn.textContent = sbmtBtn.dataset.editText;
                sbmtBtn.edit_elem = elem.parentElement;
                appFrom.name.value = elem.parentElement.querySelector('.todo-list__item__name').textContent.trim();
                sbmtBtn.nextElementSibling.classList.remove('invisible');
                appFrom.priority.checked = elem.parentElement.querySelector('.todo-list__item__priority') ? true : false;
                console.log(sbmtBtn.edit_elem);
            }
            });
        };
        let del_btn_func = function(elem){
            elem.addEventListener('click', function(event){
                elem.parentElement.remove();
            });
        };
        let add_events_to_li = function(elem){
            const pass = elem.querySelector('.todo-list__item__pass');
            const editBtn = elem.querySelector('.todo-list__item__editbtn');

            elem.is_active = !pass.checked;
            editBtn.disabled = pass.checked;

            edit_btn_func(elem.querySelector('.todo-list__item__editbtn'));
            pass_chck_func(elem.querySelector('.todo-list__item__pass'));
            del_btn_func(elem.querySelector('.todo-list__item__delbtn'));
        
        }
        btns.forEach(element => {
            add_events_to_li(element);
            });

        
        appFrom.addEventListener('submit', function(event){
            event.preventDefault();
            if (sbmtBtn.edit_elem) {
                sbmtBtn.edit_elem.querySelector('.todo-list__item__name').textContent = appFrom.name.value;
                set_priority(sbmtBtn.edit_elem, appFrom.priority.checked);
                sbmtBtn.textContent = sbmtBtn.dataset.addText;
                sbmtBtn.edit_elem = null;
            }
            else {
                if (appFrom.name.value.trim()){
                    let li_ext = li.cloneNode(true);
                    li_ext.querySelector('.todo-list__item__name').textContent = appFrom.name.value.trim();
                    set_priority(li_ext, appFrom.priority.checked);
                    add_events_to_li(li_ext);
                    document.querySelector('.todo-list').append(li_ext);   
                }
            }

            appFrom.reset();
        });

        appFrom.addEventListener('reset', function(event){
            sbmtBtn.textContent = sbmtBtn.dataset.addText;
            sbmtBtn.edit_elem = null;
            appFrom.querySelector('button[type=reset]').classList.add('invisible');
            formPanel.classList.add('invisible');
        });

        document.querySelector('.todo-app__add').addEventListener('click', function(event){
            const cnl_btn = document.querySelector('.todo-app__actions').querySelector('button[type=reset]');
            if (cnl_btn){
                cnl_btn.click()
            }
            formPanel.classList.remove('invisible');
            appFrom.name.focus();
        });
    })();