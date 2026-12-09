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
    const editButtons = document.querySelectorAll('.editSheepBtn');
    const form = document.querySelector('#editSheepForm');

    const tagInput = document.querySelector('#EditsheepTag');
    const birthDateInput = document.querySelector('#EditsheepbirthDate');
    const idInput = document.querySelector('#EditsheepId');
    const commentsInput = document.querySelector('#EditsheepComments');
    const electronicIdentificationInput = document.querySelector('#EditsheepElectronicIdentification');
    const sexInput = document.querySelector('#EditsheepSex');

    editButtons.forEach(button => {
        button.addEventListener('click', () => {
            const sheepId = button.getAttribute('data-id');
            const tag = button.getAttribute('data-tag');
            const birthDate = button.getAttribute('data-birthDate');
            const comments = button.getAttribute('data-comments');
            const electronicIdentification = button.getAttribute('data-electronic-identification');
            const sex = button.getAttribute('data-sex');
            // Fill form fields
            idInput.value = sheepId;
            tagInput.value = tag;
            birthDateInput.value = formatDateForInput(birthDate);
            commentsInput.value = comments;
            electronicIdentificationInput.value = electronicIdentification || '';
            sexInput.value = sex || '';
            
            // Update form action dynamically
            form.action = `/updateSheep/${sheepId}`;
            //form.action = '/add';

        });
    });
});
