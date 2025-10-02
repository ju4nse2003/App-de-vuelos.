// Modelos de ejemplo
const modelos = [
  { modelo: 'A320', cap: 150 },
  { modelo: 'B737', cap: 160 }
];

let programas = [], vuelos = [];
let editandoIndex = -1; // Para saber si estamos editando

// Inicialización DOM
const selModelo = document.getElementById('sel-modelo');
const selProg = document.getElementById('sel-programa');
const csvProg = document.getElementById('csv-programas');
const btnRegistrar = document.getElementById('btn-registrar');
const btnCancelar = document.getElementById('btn-cancelar');
const btnLimpiar = document.getElementById('btn-limpiar');
const fechaInput = document.getElementById('fecha-vuelo');
const horaInput = document.getElementById('hora-vuelo');
const vaciasInput = document.getElementById('plazas-vacias');

// Rellenar modelos
modelos.forEach(m => {
  selModelo.innerHTML += `<option value="${m.modelo}">${m.modelo} (${m.cap})</option>`;
});

// Cargar CSV de programas
csvProg.onchange = async e => {
  const file = e.target.files[0];
  const text = await file.text();
  const lines = text.trim().split(/\r?\n/);
  programas = lines.slice(1).filter(r => r).map(r => {
    const [nroVuelo, lineaAerea, diasSemana, origen, destino] = r.split(',');
    return { nroVuelo, lineaAerea, diasSemana, origen, destino };
  });
  selProg.innerHTML = '<option value="">-- Seleccionar Programa --</option>' +
    programas.map(p => 
      `<option value="${p.nroVuelo}">${p.nroVuelo} - ${p.lineaAerea} (${p.origen}→${p.destino})</option>`
    ).join('');
};

// Cargar vuelos desde localStorage
document.addEventListener('DOMContentLoaded', () => {
  const raw = localStorage.getItem('vuelos');
  if (raw) vuelos = JSON.parse(raw);
  renderVuelos();
});

// Registrar o Actualizar vuelo
btnRegistrar.onclick = () => {
  const prog = selProg.value;
  const fecha = fechaInput.value;
  const hora = horaInput.value;
  const modelo = selModelo.value;
  const vac = +vaciasInput.value;

  // Validaciones
  if (isNaN(vac) || vac < 0) {
    return alert('Ingrese un número válido de plazas vacías');
  }
  if (!modelo) return alert('Seleccione un modelo de avión');
  if (!prog || !fecha || !hora) return alert('Seleccione programa, fecha y hora');

  const vueloData = { prog, fecha, modelo, vacias: vac, hora };

  if (editandoIndex >= 0) {
    // ACTUALIZAR vuelo existente
    vuelos[editandoIndex] = vueloData;
    editandoIndex = -1;
    btnRegistrar.textContent = 'Registrar Vuelo';
    btnCancelar.style.display = 'none';
  } else {
    // CREAR nuevo vuelo
    vuelos.push(vueloData);
  }

  localStorage.setItem('vuelos', JSON.stringify(vuelos));
  limpiarFormulario();
  renderVuelos();
};

// Cancelar edición
btnCancelar.onclick = () => {
  editandoIndex = -1;
  btnRegistrar.textContent = 'Registrar Vuelo';
  btnCancelar.style.display = 'none';
  limpiarFormulario();
};

// Limpiar todos los registros
btnLimpiar.onclick = () => {
  if (!confirm('¿Borrar todos los vuelos?')) return;
  vuelos = [];
  localStorage.removeItem('vuelos');
  renderVuelos();
};

// Función para editar un vuelo
function editarVuelo(index) {
  const v = vuelos[index];
  editandoIndex = index;
  
  // Llenar el formulario con los datos
  selProg.value = v.prog;
  fechaInput.value = v.fecha;
  horaInput.value = v.hora;
  selModelo.value = v.modelo;
  vaciasInput.value = v.vacias;

  // Cambiar texto del botón
  btnRegistrar.textContent = 'Actualizar Vuelo';
  btnCancelar.style.display = 'inline-block';
  
  // Scroll al formulario
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Función para eliminar un vuelo
function eliminarVuelo(index) {
  if (!confirm('¿Eliminar este vuelo?')) return;
  
  // ELIMINAR del array
  vuelos.splice(index, 1);
  localStorage.setItem('vuelos', JSON.stringify(vuelos));
  renderVuelos();
}

// Limpiar formulario
function limpiarFormulario() {
  selProg.value = '';
  fechaInput.value = '';
  horaInput.value = '';
  selModelo.value = '';
  vaciasInput.value = '';
}

// Renderizar tabla
function renderVuelos() {
  const tbody = document.getElementById('vuelos-body');
  tbody.innerHTML = '';
  
  if (vuelos.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color: #999;">No hay vuelos registrados</td></tr>';
    return;
  }

  vuelos.forEach((v, i) => {
    const pInfo = programas.find(p => p.nroVuelo === v.prog) || {};
    tbody.innerHTML += `
      <tr>
        <td>${v.prog}</td>
        <td>${pInfo.lineaAerea || '-'}</td>
        <td>${pInfo.origen || '-'} → ${pInfo.destino || '-'}</td>
        <td>${v.fecha}</td>
        <td>${v.hora}</td>
        <td>${v.modelo}</td>
        <td>${v.vacias}</td>
        <td>
          <button onclick="editarVuelo(${i})" class="btn-editar">✏️ Editar</button>
          <button onclick="eliminarVuelo(${i})" class="btn-eliminar">🗑️ Eliminar</button>
        </td>
      </tr>
    `;
  });
}
