document.addEventListener('DOMContentLoaded', () => {

    const toggleButtonState = (formId, buttonId) => {
        const form = document.getElementById(formId);
        const button = document.getElementById(buttonId);

        if(!form || !button) return;

        form.addEventListener('change', () => {
            const checkedBoxes = form.querySelectorAll('input[type="checkbox"]:checked');

            button.disabled = checkedBoxes.length === 0;
        });
    };

    toggleButtonState('borrow-form', 'borrow-btn');
    toggleButtonState('return-form', 'return-btn');
});