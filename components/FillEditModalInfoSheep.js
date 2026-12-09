// Helper function to safely format dates
function formatDateForInput(dateValue) {
    if (!dateValue) return '';
    try {
        // If it's already in ISO format (YYYY-MM-DD), just return it
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
            return dateValue;
        }
        const date = new Date(dateValue);
        // Check if date is valid
        if (isNaN(date.getTime())) {
            return '';
        }
        // Check if it's the exact epoch timestamp (0) - which indicates an empty/null date
        if (date.getTime() === 0) {
            return '';
        }
        return date.toISOString().split('T')[0];
    } catch (e) {
        return '';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const infoButtons = document.querySelectorAll('.infoSheepBtn');

    const tagInput = document.querySelector('#InfosheepTag');
    const electronicIdentificationInput = document.querySelector('#InfosheepElectronicIdentification');
    const birthDateInput = document.querySelector('#InfosheepbirthDate');
    const sexInput = document.querySelector('#InfosheepSex');
    const commentsInput = document.querySelector('#InfosheepComments');
    const idInput = document.querySelector('#InfosheepId');



    infoButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const sheepId = button.getAttribute('data-infoid');
            const tag = button.getAttribute('data-infotag');
            const electronicIdentification = button.getAttribute('data-infoelectronicidentification');
            const birthDate = button.getAttribute('data-infobirthDate');
            const sex = button.getAttribute('data-infosex');
            const comments = button.getAttribute('data-infocomments');

            idInput.value = sheepId;
            tagInput.value = tag || '';
            electronicIdentificationInput.value = electronicIdentification || '';
            birthDateInput.value = formatDateForInput(birthDate);
            sexInput.value = sex || '';
            commentsInput.value = comments || '';
            

            // Update form action dynamically
            //form.action = `/updateSheep/${sheepId}`;
            //form.action = '/add';

        });
        
    });

    const sheepinfoEditBtn = document.querySelector('#sheepinfoEditBtn');

    sheepinfoEditBtn.addEventListener('click', () => {
        const sheepId = idInput.value; // pega o id da vaca do modal info
        if (!sheepId) return;

        // Encontra o botão de editar na tabela com o mesmo id
        const editBtn = document.querySelector(`.editSheepBtn[data-id="${sheepId}"]`);
        if (editBtn) {
            editBtn.click(); // simula o clique
        }

        // Fecha o modal info
        const infoModal = bootstrap.Modal.getInstance(document.getElementById('infoSheepModal'));
        if (infoModal) infoModal.hide();
    });

    const sheepinfoDeleteBtn = document.querySelector('#sheepinfoDeleteBtn');

    sheepinfoDeleteBtn.addEventListener('click', () => {
        const sheepId = idInput.value; // pega o id da vaca do modal info
        if (!sheepId) return;

        // Encontra o botão de editar na tabela com o mesmo id
            const deleteBtn = document.querySelector(`.deleteSheepBtn[data-id="/deleteSheep/${sheepId}"]`);

        if (deleteBtn) {
            deleteBtn.click(); // simula o clique
        }

        // Fecha o modal info
        const infoModal = bootstrap.Modal.getInstance(document.getElementById('infoSheepModal'));
        if (infoModal) infoModal.hide();
    });
});
