const form = document.getElementById('registroForm');
const formTitulo = document.getElementById('formTitulo');
const registroIdInput = document.getElementById('registroId');
const nombreInput = document.getElementById('nombre');
const correoInput = document.getElementById('correo');
const carreraInput = document.getElementById('carrera');
const estadoInput = document.getElementById('estado');
const btnGuardar = document.getElementById('btnGuardar');
const btnCancelar = document.getElementById('btnCancelar');

const buscarInput = document.getElementById('buscarInput');
const btnBuscar = document.getElementById('btnBuscar');
const btnLimpiarFiltro = document.getElementById('btnLimpiarFiltro');
const tablaBody = document.getElementById('tablaBody');
const mensajeBox = document.getElementById('mensaje');

const STORAGE_KEY = 'crud_registros_local_v1';
let registrosCache = [];
let modoLocal = false;

function mostrarMensaje(texto, tipo = 'exito') {
  mensajeBox.textContent = texto;
  mensajeBox.className = `mensaje ${tipo}`;
  setTimeout(() => {
    mensajeBox.className = 'mensaje oculto';
  }, 4000);
}

function resetearFormulario() {
  registroIdInput.value = '';
  form.reset();
  formTitulo.textContent = 'Nuevo registro';
  btnGuardar.textContent = 'Guardar registro';
  btnCancelar.classList.add('oculto');
}

function leerStorage() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function guardarStorage(lista) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
}

function filtrarLocal(lista, filtro) {
  const q = (filtro || '').trim().toLowerCase();
  if (!q) return [...lista].sort((a, b) => b.id - a.id);
  return lista
    .filter(
      (r) =>
        r.nombre.toLowerCase().includes(q) ||
        r.correo.toLowerCase().includes(q) ||
        r.carrera.toLowerCase().includes(q)
    )
    .sort((a, b) => b.id - a.id);
}

// 4. CONSULTAR registros
async function cargarRegistros(filtro = '') {
  try {
    const url = filtro
      ? `/api/estudiantes?q=${encodeURIComponent(filtro)}`
      : '/api/estudiantes';
    const resp = await fetch(url);
    const contentType = resp.headers.get('content-type') || '';

    if (!contentType.includes('application/json')) {
      modoLocal = true;
      const localData = filtrarLocal(leerStorage(), filtro);
      registrosCache = localData;
      renderizarTabla(localData);
      return;
    }

    const data = await resp.json();
    if (!resp.ok) {
      throw new Error(data.error || 'No se pudieron cargar los registros.');
    }

    modoLocal = false;
    registrosCache = data;
    renderizarTabla(data);
  } catch {
    modoLocal = true;
    const localData = filtrarLocal(leerStorage(), filtro);
    registrosCache = localData;
    renderizarTabla(localData);
  }
}

function renderizarTabla(registros) {
  if (!registros.length) {
    tablaBody.innerHTML = `<tr><td colspan="6" class="centrado">No hay registros para mostrar.</td></tr>`;
    return;
  }

  tablaBody.innerHTML = registros
    .map(
      (item) => `
      <tr>
        <td>${item.id}</td>
        <td>${escaparHtml(item.nombre)}</td>
        <td>${escaparHtml(item.correo)}</td>
        <td>${escaparHtml(item.carrera)}</td>
        <td>${escaparHtml(item.estado)}</td>
        <td class="acciones-fila">
          <button type="button" class="btn editar" onclick="prepararEdicion(${item.id})">Editar</button>
          <button type="button" class="btn borrar" onclick="eliminarRegistro(${item.id})">Borrar</button>
        </td>
      </tr>
    `
    )
    .join('');
}

function escaparHtml(valor) {
  const div = document.createElement('div');
  div.textContent = valor;
  return div.innerHTML;
}

// 1 y 2. INSERTAR o MODIFICAR registro
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const id = registroIdInput.value;
  const payload = {
    nombre: nombreInput.value.trim(),
    correo: correoInput.value.trim(),
    carrera: carreraInput.value.trim(),
    estado: estadoInput.value
  };

  if (modoLocal) {
    const lista = leerStorage();
    const correoDuplicado = lista.some(
      (r) => r.correo.toLowerCase() === payload.correo.toLowerCase() && String(r.id) !== String(id)
    );
    if (correoDuplicado) {
      mostrarMensaje('Ya existe un registro con ese correo.', 'error');
      return;
    }

    if (id) {
      const idx = lista.findIndex((r) => String(r.id) === String(id));
      if (idx === -1) {
        mostrarMensaje('Registro no encontrado.', 'error');
        return;
      }
      lista[idx] = { id: Number(id), ...payload };
      guardarStorage(lista);
      mostrarMensaje('Registro modificado correctamente.', 'exito');
    } else {
      const nuevoId = lista.length ? Math.max(...lista.map((r) => Number(r.id) || 0)) + 1 : 1;
      lista.push({ id: nuevoId, ...payload });
      guardarStorage(lista);
      mostrarMensaje('Registro insertado correctamente.', 'exito');
    }

    resetearFormulario();
    cargarRegistros(buscarInput.value);
    return;
  }

  try {
    const url = id ? `/api/estudiantes/${id}` : '/api/estudiantes';
    const method = id ? 'PUT' : 'POST';

    const resp = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await resp.json();
    if (!resp.ok) {
      throw new Error(data.error || 'Error al guardar los datos.');
    }

    mostrarMensaje(
      id ? 'Registro modificado correctamente.' : 'Registro insertado correctamente.',
      'exito'
    );
    resetearFormulario();
    cargarRegistros(buscarInput.value);
  } catch (err) {
    mostrarMensaje(err.message, 'error');
  }
});

// Preparar formulario para MODIFICAR
window.prepararEdicion = function (id) {
  const registro = registrosCache.find((r) => r.id === id);
  if (!registro) return;

  registroIdInput.value = registro.id;
  nombreInput.value = registro.nombre;
  correoInput.value = registro.correo;
  carreraInput.value = registro.carrera;
  estadoInput.value = registro.estado;

  formTitulo.textContent = `Editando registro #${registro.id}`;
  btnGuardar.textContent = 'Actualizar registro';
  btnCancelar.classList.remove('oculto');
  nombreInput.focus();
};

btnCancelar.addEventListener('click', resetearFormulario);

// 3. BORRAR registro
window.eliminarRegistro = async function (id) {
  const confirmar = confirm(`¿Deseas eliminar el registro #${id}? Esta acción no se puede deshacer.`);
  if (!confirmar) return;

  if (modoLocal) {
    const lista = leerStorage().filter((r) => r.id !== id);
    guardarStorage(lista);
    mostrarMensaje('Registro borrado correctamente.', 'exito');
    if (registroIdInput.value === String(id)) {
      resetearFormulario();
    }
    cargarRegistros(buscarInput.value);
    return;
  }

  try {
    const resp = await fetch(`/api/estudiantes/${id}`, { method: 'DELETE' });
    const data = await resp.json();

    if (!resp.ok) {
      throw new Error(data.error || 'Error al borrar el registro.');
    }

    mostrarMensaje('Registro borrado correctamente.', 'exito');
    if (registroIdInput.value === String(id)) {
      resetearFormulario();
    }
    cargarRegistros(buscarInput.value);
  } catch (err) {
    mostrarMensaje(err.message, 'error');
  }
};

btnBuscar.addEventListener('click', () => cargarRegistros(buscarInput.value));
buscarInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    cargarRegistros(buscarInput.value);
  }
});

btnLimpiarFiltro.addEventListener('click', () => {
  buscarInput.value = '';
  cargarRegistros('');
});

// Carga inicial
cargarRegistros();
