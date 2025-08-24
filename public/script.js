// URL base de tu API, asumiendo que está corriendo localmente
const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
    const searchForm = document.getElementById('searchForm');
    const searchResultsDiv = document.getElementById('searchResults');
    const statsContainer = document.getElementById('statsContainer');

    // Maneja la búsqueda al enviar el formulario
    searchForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nombre = document.getElementById('nombre').value;
        const departamento = document.getElementById('departamento').value;
        const edad = document.getElementById('edad').value;

        const params = new URLSearchParams();
        if (nombre) params.append('nombre', nombre);
        if (departamento) params.append('departamento', departamento);
        if (edad) params.append('edad', edad);

        try {
            const response = await fetch(`${API_URL}/personas/buscar?${params.toString()}`);
            const data = await response.json();
            if (response.ok) {
                renderSearchResults(data.personas);
            } else {
                searchResultsDiv.innerHTML = `<p class="error">${data.error}</p>`;
            }
        } catch (error) {
            console.error('Error al buscar personas:', error);
            searchResultsDiv.innerHTML = '<p class="error">Error al conectar con el servidor. Inténtalo de nuevo más tarde.</p>';
        }
    });

    // Función para renderizar los resultados de la búsqueda
    const renderSearchResults = (personas) => {
        searchResultsDiv.innerHTML = '';
        if (personas.length === 0) {
            searchResultsDiv.innerHTML = '<p class="no-results">No se encontraron personas con esos criterios.</p>';
            return;
        }

        personas.forEach(persona => {
            const card = document.createElement('div');
            card.className = 'person-card';
            card.innerHTML = `
                ${persona.foto_url ? `<img src="${persona.foto_url}" alt="Foto de ${persona.nombre}">` : ''}
                <h3>${persona.nombre}</h3>
                <p><strong>Edad:</strong> ${persona.edad}</p>
                <p><strong>Género:</strong> ${persona.genero}</p>
                <p><strong>Desaparecido en:</strong> ${persona.departamento_desaparicion}</p>
                <p><strong>Fecha de desaparición:</strong> ${new Date(persona.fecha_desaparicion).toLocaleDateString()}</p>
            `;
            searchResultsDiv.appendChild(card);
        });
    };

    // Función para obtener y renderizar estadísticas
    const fetchAndRenderStats = async () => {
        try {
            const response = await fetch(`${API_URL}/estadisticas`);
            const data = await response.json();
            
            if (response.ok) {
                renderStats(data);
                renderCharts(data);
            } else {
                statsContainer.innerHTML = `<p class="error">${data.error}</p>`;
            }
        } catch (error) {
            console.error('Error al obtener estadísticas:', error);
            statsContainer.innerHTML = '<p class="error">Error al cargar las estadísticas. Inténtalo de nuevo más tarde.</p>';
        }
    };

    // Renderiza las tarjetas de estadísticas
    const renderStats = (data) => {
        statsContainer.innerHTML = `
            <div class="stat-card">
                <h3>Total de Reportes</h3>
                <p>${data.totalPersonas}</p>
            </div>
            <div class="stat-card">
                <h3>Total de Testimonios</h3>
                <p>${data.totalTestimonios}</p>
            </div>
        `;
    };

    // Renderiza los gráficos usando Chart.js
    const renderCharts = (data) => {
        // Gráfico de Departamentos
        const chartDepartamentos = document.getElementById('chartDepartamentos').getContext('2d');
        new Chart(chartDepartamentos, {
            type: 'bar',
            data: {
                labels: data.personasPorDepartamento.map(d => d.departamento),
                datasets: [{
                    label: 'Reportes',
                    data: data.personasPorDepartamento.map(d => d.cantidad),
                    backgroundColor: 'rgba(63, 81, 181, 0.7)',
                    borderColor: 'rgba(63, 81, 181, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: { y: { beginAtZero: true } }
            }
        });

        // Gráfico de Edades
        const chartEdades = document.getElementById('chartEdades').getContext('2d');
        new Chart(chartEdades, {
            type: 'pie',
            data: {
                labels: data.personasPorEdad.map(d => d.rango_edad),
                datasets: [{
                    label: 'Personas por Edad',
                    data: data.personasPorEdad.map(d => d.cantidad),
                    backgroundColor: [
                        'rgba(255, 99, 132, 0.7)',
                        'rgba(54, 162, 235, 0.7)',
                        'rgba(255, 206, 86, 0.7)',
                        'rgba(75, 192, 192, 0.7)'
                    ],
                    borderColor: [
                        'rgba(255, 99, 132, 1)',
                        'rgba(54, 162, 235, 1)',
                        'rgba(255, 206, 86, 1)',
                        'rgba(75, 192, 192, 1)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true
            }
        });

        // Gráfico de Géneros
        const chartGeneros = document.getElementById('chartGeneros').getContext('2d');
        new Chart(chartGeneros, {
            type: 'bar',
            data: {
                labels: data.personasPorGenero.map(d => d.genero),
                datasets: [{
                    label: 'Reportes',
                    data: data.personasPorGenero.map(d => d.cantidad),
                    backgroundColor: 'rgba(244, 67, 54, 0.7)',
                    borderColor: 'rgba(244, 67, 54, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: { y: { beginAtZero: true } }
            }
        });
    };

    // Llama a la función de estadísticas al cargar la página
    fetchAndRenderStats();
});