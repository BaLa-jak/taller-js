import { talleres } from "./datosTalleres.js";
const contenedorTalleres = document.querySelector("#lista-talleres");

const inputTallerSeleccionado = document.querySelector("#taller-seleccionado");

const mensaje = document.querySelector("#mensaje");
let tallerSeleccionado = null;
const formularioRegistro = document.querySelector("#formulario-registro");
const inputNombre = document.querySelector("#nombre");
const inputCorreo = document.querySelector("#correo");
const listaInscritos = document.querySelector("#lista-inscritos");
const inscritos = [];
const buscador = document.querySelector("#buscador");
function mostrarTalleres(lista = talleres) {
  contenedorTalleres.innerHTML = "";
  if (lista.length === 0) {
    contenedorTalleres.innerHTML = '<p class="empty-state">No se encontraron talleres.</p>';
    return;
  }
  lista.forEach(function (taller) {
    const cuposDisponibles = taller.cupo - taller.inscritos;
    const hayCupo = cuposDisponibles > 0;
    const pct = Math.min(Math.round((taller.inscritos / taller.cupo) * 100), 100);
    const tarjeta = document.createElement("article");
    tarjeta.classList.add("tarjeta");
    tarjeta.innerHTML = `
<div class="tarjeta-header">
  <h3>${taller.nombre}</h3>
  <span class="badge">${taller.categoria}</span>
</div>
<p class="tarjeta-meta">${taller.instructor}</p>
<p class="tarjeta-desc">${taller.descripcion}</p>
<div class="tarjeta-footer">
  <div class="progreso">
    <div class="progreso-fill ${hayCupo ? "" : "progreso-fill--lleno"}" style="width:${pct}%"></div>
  </div>
  <div class="tarjeta-actions">
    <span class="badge ${hayCupo ? "badge--success" : "badge--danger"}">
      ${hayCupo ? `${cuposDisponibles} cupos` : "Cupo lleno"}
    </span>
    <button class="btn-seleccionar" data-id="${taller.id}" ${hayCupo ? "" : "disabled"}>
      Seleccionar
    </button>
  </div>
</div>
`;
    contenedorTalleres.appendChild(tarjeta);
  });
}
function mostrarMensaje(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = `mensaje ${tipo}`;
}
contenedorTalleres.addEventListener("click", function (evento) {
  if (evento.target.classList.contains("btn-seleccionar")) {
    document.querySelectorAll(".tarjeta--seleccionada").forEach(function (t) {
      t.classList.remove("tarjeta--seleccionada");
    });
    evento.target.closest(".tarjeta").classList.add("tarjeta--seleccionada");

    const idTaller = Number(evento.target.dataset.id);
    tallerSeleccionado = talleres.find(function (taller) {
      return taller.id === idTaller;
    });
    inputTallerSeleccionado.value = tallerSeleccionado.nombre;
    mostrarMensaje(`Taller seleccionado: ${tallerSeleccionado.nombre}`, "info");
  }
});
function validarCorreoInstitucional(correo) {
  const expresion = /^[0-9]{8,11}@ues\.mx$/i;
  return expresion.test(correo);
}

function mostrarInscritos() {
  listaInscritos.innerHTML = "";
  const contador = document.querySelector("#contador-inscritos");
  if (contador) contador.textContent = inscritos.length;
  if (inscritos.length === 0) {
    listaInscritos.innerHTML = '<li class="lista-vacia">Sin inscritos aún.</li>';
    return;
  }
  inscritos.forEach(function (inscrito) {
    const iniciales = inscrito.nombre
      .split(" ")
      .slice(0, 2)
      .map(function (w) { return w[0]; })
      .join("");
    const item = document.createElement("li");
    item.classList.add("inscrito-item");
    item.innerHTML = `
<div class="inscrito-avatar">${iniciales}</div>
<div class="inscrito-info">
  <div class="inscrito-nombre">${inscrito.nombre}</div>
  <div class="inscrito-correo">${inscrito.correo}</div>
</div>
<span class="inscrito-taller" title="${inscrito.taller}">${inscrito.taller}</span>
`;
    listaInscritos.appendChild(item);
  });
}
formularioRegistro.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const nombre = inputNombre.value.trim();
  const correo = inputCorreo.value.trim();
  if (nombre === "" || correo === "") {
    mostrarMensaje("Todos los campos son obligatorios.", "error");
    return;
  }
  if (tallerSeleccionado === null) {
    mostrarMensaje("Debes seleccionar un taller antes de registrar.", "error");
    return;
  }
  if (!validarCorreoInstitucional(correo)) {
    mostrarMensaje(
      "El correo debe tener el formato institucional. Ejemplo:12345678901@ues.mx",
      "error",
    );
    return;
  }
  const correoDuplicado = inscritos.some(function (inscrito) {
    return inscrito.correo.toLowerCase() === correo.toLowerCase();
  });
  if (correoDuplicado) {
    mostrarMensaje("Este correo ya fue registrado en un taller.", "error");
    return;
  }
  const cuposDisponibles =
    tallerSeleccionado.cupo - tallerSeleccionado.inscritos;
  if (cuposDisponibles <= 0) {
    mostrarMensaje(
      "El taller seleccionado ya no tiene cupo disponible.",
      "error",
    );
    return;
  }
  const nuevoRegistro = {
    nombre: nombre,
    correo: correo,
    taller: tallerSeleccionado.nombre,
  };
  inscritos.push(nuevoRegistro);
  tallerSeleccionado.inscritos++;
  mostrarInscritos();
  mostrarTalleres();
  mostrarMensaje("Alumno registrado correctamente.", "exito");
  formularioRegistro.reset();
  tallerSeleccionado = null;
});

buscador.addEventListener("input", function () {
  const textoBusqueda = buscador.value.toLowerCase();
  const talleresFiltrados = talleres.filter(function (taller) {
    return taller.nombre.toLowerCase().includes(textoBusqueda);
  });

  mostrarTalleres(talleresFiltrados);
});

mostrarTalleres();
mostrarInscritos();
