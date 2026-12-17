/* =========================================
   W16 - CTA: ELLOS LO NECESITAN
   ========================================= */
(function () {
    "use strict";

    const seccion = document.getElementById("w16");
    if (!seccion) return;

    // 1) Guarda desde dónde llegó el usuario a la búsqueda
    const boton = seccion.querySelector(".w16-boton");
    if (boton) {
        boton.addEventListener("click", () => {
            try {
                sessionStorage.setItem("woofly-origen-cta", seccion.id);
            } catch (error) {
                /* El almacenamiento no está disponible: no pasa nada, el enlace igual funciona */
            }
        });
    }

    // 2) Animación de entrada al llegar a la sección
    const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducirMovimiento || !("IntersectionObserver" in window)) return;

    seccion.classList.add("w16-cta--animar");

    const observador = new IntersectionObserver((entradas, obs) => {
        entradas.forEach((entrada) => {
            if (entrada.isIntersecting) {
                seccion.classList.add("w16-cta--visible");
                obs.unobserve(seccion);
            }
        });
    }, { threshold: 0.25 });

    observador.observe(seccion);
})();
/* =========================================
   W21 - SERVICIOS OFRECIDOS
   Funcionalidades exclusivas de la sección 21
========================================= */

(function () {

    const seccion = document.getElementById("w21");

    // Si la sección no está en la página, no ejecutar este código.
    if (!seccion) return;

    // Buscar elementos únicamente dentro de W21.
    const $ = (id) => seccion.querySelector("#w21-" + id);

    const KEY = "woofly-w21-servicios";

    const INICIALES = [
        {
            id: 1,
            icono: "🐾",
            nombre: "Paseo",
            precio: 50,
            unidad: ""
        },
        {
            id: 2,
            icono: "🏠",
            nombre: "Cuidado en casa",
            precio: 150,
            unidad: "/día"
        },
        {
            id: 3,
            icono: "❤️",
            nombre: "Visita a domicilio",
            precio: 30,
            unidad: ""
        }
    ];

    let servicios = cargar();
    let editandoId = null;

    function copiar(datos) {
        return JSON.parse(JSON.stringify(datos));
    }

    function cargar() {
        try {
            const datos = JSON.parse(localStorage.getItem(KEY));

            if (Array.isArray(datos)) {
                return datos;
            }
        } catch (error) {
            console.warn("No se pudieron cargar los servicios:", error);
        }

        return copiar(INICIALES);
    }

    function guardar() {
        try {
            localStorage.setItem(KEY, JSON.stringify(servicios));
        } catch (error) {
            console.warn("No se pudieron guardar los servicios:", error);
        }
    }

    function etiqueta(servicio) {
        return servicio.nombre + " · " +
            servicio.precio + " Bs" + servicio.unidad;
    }

    // Dibujar servicios en la página y en la ventana.
    function dibujar() {
        const ul = $("servicios");
        const lista = $("lista");

        ul.textContent = "";
        lista.textContent = "";

        if (servicios.length === 0) {
            const vacio = document.createElement("li");

            vacio.className = "w21-vacio";
            vacio.textContent =
                "Aún no hay servicios. Pulsa Editar para añadir el primero.";

            ul.appendChild(vacio);
        }

        servicios.forEach(function (servicio, indice) {

            // Píldora del recuadro principal.
            const li = document.createElement("li");
            li.className = "w21-servicio w21-c" + (indice % 6);

            const icono = document.createElement("span");
            icono.className = "w21-icono";
            icono.setAttribute("aria-hidden", "true");
            icono.textContent = servicio.icono;

            const texto = document.createElement("span");
            texto.textContent = etiqueta(servicio);

            li.appendChild(icono);
            li.appendChild(texto);
            ul.appendChild(li);

            // Fila dentro de la ventana emergente.
            const fila = document.createElement("li");
            fila.className = "w21-fila";

            const nombre = document.createElement("span");
            nombre.className = "w21-nombre-fila";
            nombre.textContent =
                servicio.icono + " " + etiqueta(servicio);

            const botones = document.createElement("div");
            botones.className = "w21-botones";

            const editar = document.createElement("button");
            editar.type = "button";
            editar.className = "w21-btn w21-btn-sec w21-pequeno";
            editar.textContent = "Editar";

            editar.addEventListener("click", function () {
                empezarEdicion(servicio.id);
            });

            const eliminar = document.createElement("button");
            eliminar.type = "button";
            eliminar.className = "w21-btn w21-btn-peligro w21-pequeno";
            eliminar.textContent = "Eliminar";

            eliminar.addEventListener("click", function () {
                eliminarServicio(servicio.id);
            });

            botones.appendChild(editar);
            botones.appendChild(eliminar);

            fila.appendChild(nombre);
            fila.appendChild(botones);

            lista.appendChild(fila);
        });
    }

    // Cargar datos de un servicio en el formulario.
    function empezarEdicion(id) {
        const servicio = servicios.find(function (elemento) {
            return elemento.id === id;
        });

        if (!servicio) return;

        editandoId = id;

        $("icono").value = servicio.icono;
        $("nombre").value = servicio.nombre;
        $("precio").value = servicio.precio;
        $("unidad").value = servicio.unidad;

        $("guardar").textContent = "Guardar cambios";
        $("cancelar").hidden = false;
        $("error").textContent = "";

        $("nombre").focus();
    }

    // Limpiar el formulario y cancelar la edición.
    function terminarEdicion() {
        editandoId = null;

        $("formulario").reset();
        $("guardar").textContent = "Añadir servicio";
        $("cancelar").hidden = true;
        $("error").textContent = "";
    }

    // Eliminar un servicio.
    function eliminarServicio(id) {
        servicios = servicios.filter(function (servicio) {
            return servicio.id !== id;
        });

        if (editandoId === id) {
            terminarEdicion();
        }

        guardar();
        dibujar();
    }

    // Abrir ventana.
    function abrirVentana() {
        terminarEdicion();
        $("ventana").showModal();
    }

    // Cerrar ventana.
    function cerrarVentana() {
        terminarEdicion();
        $("ventana").close();
    }

    // Eventos de los botones.
    $("abrir").addEventListener("click", abrirVentana);
    $("cerrar").addEventListener("click", cerrarVentana);
    $("listo").addEventListener("click", cerrarVentana);

    // Cerrar al pulsar fuera del cuadro.
    $("ventana").addEventListener("click", function (evento) {
        if (evento.target === $("ventana")) {
            cerrarVentana();
        }
    });

    // Añadir o guardar cambios de un servicio.
    $("formulario").addEventListener("submit", function (evento) {
        evento.preventDefault();

        const nombre = $("nombre").value.trim();
        const precio = parseFloat($("precio").value);

        if (!nombre) {
            $("error").textContent =
                "Escribe el nombre del servicio.";
            return;
        }

        if (isNaN(precio) || precio < 0) {
            $("error").textContent =
                "Escribe un precio válido.";
            return;
        }

        const datos = {
            icono: $("icono").value,
            nombre: nombre,
            precio: precio,
            unidad: $("unidad").value
        };

        if (editandoId !== null) {

            // Actualizar servicio existente.
            servicios = servicios.map(function (servicio) {
                if (servicio.id === editandoId) {
                    return Object.assign(
                        { id: servicio.id },
                        datos
                    );
                }

                return servicio;
            });

        } else {

            // Crear un nuevo servicio.
            const nuevoId = servicios.reduce(
                function (mayor, servicio) {
                    return Math.max(mayor, servicio.id);
                },
                0
            ) + 1;

            servicios.push(
                Object.assign({ id: nuevoId }, datos)
            );
        }

        guardar();
        terminarEdicion();
        dibujar();
    });

    // Cancelar edición.
    $("cancelar").addEventListener("click", terminarEdicion);

    // Restaurar los tres servicios iniciales.
    $("restaurar").addEventListener("click", function () {
        servicios = copiar(INICIALES);

        terminarEdicion();
        guardar();
        dibujar();
    });

    // Mostrar los servicios al cargar la página.
    dibujar();

})();

// =========================================
// W23 - DISPONIBILIDAD DEL CUIDADOR
// =========================================

// Datos iniciales del cuidador
const w23Disponibilidad = {

    // 1 = lunes, 2 = martes ... 6 = sábado, 0 = domingo
    dias: [1, 2, 3, 4, 5, 0],

    horario: "Mañanas y tardes",

    respuesta: "Respuesta en menos de 1 hora."

};

// Orden de los días: lunes a domingo
const w23Semana = [

    { letra: "L", numero: 1, nombre: "Lunes" },
    { letra: "M", numero: 2, nombre: "Martes" },
    { letra: "X", numero: 3, nombre: "Miércoles" },
    { letra: "J", numero: 4, nombre: "Jueves" },
    { letra: "V", numero: 5, nombre: "Viernes" },
    { letra: "S", numero: 6, nombre: "Sábado" },
    { letra: "D", numero: 0, nombre: "Domingo" }

];

// Elementos de la sección W23
const w23ListaDias = document.getElementById("w23-dias");
const w23Resumen = document.getElementById("w23-resumen");
const w23Info = document.getElementById("w23-info");

// Días que están seleccionados
const w23Seleccionados = new Set(w23Disponibilidad.dias);


// =========================================
// GENERAR LOS BOTONES DE LOS DÍAS
// =========================================

if (w23ListaDias) {

    w23ListaDias.innerHTML = w23Semana.map((dia) => {

        const w23Activo = w23Seleccionados.has(dia.numero);

        return `
            <li>

                <button
                    type="button"
                    class="w23-dia ${w23Activo ? "w23-dia--si" : "w23-dia--no"}"
                    data-dia="${dia.numero}"
                    aria-pressed="${w23Activo}"
                    aria-label="${dia.nombre}"
                    title="${dia.nombre}"
                >
                    ${dia.letra}
                </button>

            </li>
        `;

    }).join("");

}


// =========================================
// ACTUALIZAR EL RESUMEN DE DÍAS
// =========================================

function w23ActualizarResumen() {

    const w23Nombres = w23Semana

        .filter((dia) => w23Seleccionados.has(dia.numero))

        .map((dia) => dia.nombre);

    w23Resumen.textContent = w23Nombres.length

        ? "Días disponibles: " + w23Nombres.join(", ")

        : "Ningún día seleccionado";

}


// =========================================
// SELECCIONAR O DESELECCIONAR DÍAS
// =========================================

if (w23ListaDias) {

    w23ListaDias.addEventListener("click", (evento) => {

        const w23Boton = evento.target.closest(".w23-dia");

        if (!w23Boton) {
            return;
        }

        const w23Numero = Number(w23Boton.dataset.dia);

        const w23AhoraActivo = !w23Seleccionados.has(w23Numero);

        if (w23AhoraActivo) {

            w23Seleccionados.add(w23Numero);

        } else {

            w23Seleccionados.delete(w23Numero);

        }

        // Cambiar el color del botón
        w23Boton.classList.toggle(
            "w23-dia--si",
            w23AhoraActivo
        );

        w23Boton.classList.toggle(
            "w23-dia--no",
            !w23AhoraActivo
        );

        // Actualizar accesibilidad
        w23Boton.setAttribute(
            "aria-pressed",
            w23AhoraActivo
        );

        // Actualizar texto
        w23ActualizarResumen();

    });

}


// =========================================
// MOSTRAR INFORMACIÓN DEL CUIDADOR
// =========================================

if (w23Resumen && w23Info) {

    w23ActualizarResumen();

    w23Info.textContent =
        w23Disponibilidad.horario +
        " · " +
        w23Disponibilidad.respuesta;

}


/* =================================
   W27 - BUSCADOR DE CUIDADORES
================================= */

/* =================================
   W27 - BUSCADOR DE CUIDADORES
   Conecta W27 + W28 + W29
================================= */

(() => {
    const seccion = document.getElementById("w27");

    if (!seccion) return;

    const formulario = seccion.querySelector("#w27-form-filtros");

    const numero = document.getElementById("w28-numero");
    const etiqueta = document.getElementById("w28-etiqueta");

    const contador = document.getElementById("w27-contador");

    const tituloW29 = document.querySelector(
        ".w29-caregivers-list__title"
    );

    const tarjetas = document.querySelectorAll(
        ".w29-caregiver-card"
    );

    if (!formulario || !tarjetas.length) return;

    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        buscarCuidadores();
    });

    function buscarCuidadores() {

        const servicio = document.getElementById("w27-servicio").value;
        const fecha = document.getElementById("w27-fecha").value;
        const zona = document.getElementById("w27-zona").value;
        const precio = document.getElementById("w27-precio").value;

        let cantidad = 0;

        tarjetas.forEach((tarjeta) => {

            // Leer información de cada cuidador
            const servicios = tarjeta.dataset.servicios
                ? tarjeta.dataset.servicios.split(",").map(s => s.trim())
                : [];

            const zonaCuidador = tarjeta.dataset.zona || "";

            const precioCuidador = Number(
                tarjeta.dataset.precio || 0
            );

            const dias = tarjeta.dataset.dias
                ? tarjeta.dataset.dias.split(",").map(Number)
                : [];

            // Comprobar servicio
            const coincideServicio =
                !servicio || servicios.includes(servicio);

            // Comprobar zona
            const coincideZona =
                !zona || zonaCuidador === zona;

            // Comprobar precio
            let coincidePrecio = true;

            if (precio) {
                const [minimo, maximo] = precio.split("-").map(Number);

                coincidePrecio =
                    precioCuidador >= minimo &&
                    precioCuidador <= maximo;
            }

            // Comprobar fecha
            let coincideFecha = true;

            if (fecha) {
                const dia = new Date(fecha + "T00:00:00").getDay();
                coincideFecha = dias.includes(dia);
            }

            // Mostrar u ocultar tarjeta
            const coincide =
                coincideServicio &&
                coincideZona &&
                coincidePrecio &&
                coincideFecha;

            tarjeta.hidden = !coincide;

            if (coincide) {
                cantidad++;
            }
        });

        // Actualizar W28
        if (numero) {
            numero.textContent = cantidad;
        }

        if (etiqueta) {
            etiqueta.textContent = cantidad === 1
                ? "cuidador encontrado"
                : "cuidadores encontrados";
        }

        // Actualizar W29
        if (tituloW29) {
            tituloW29.textContent = cantidad === 1
                ? "1 cuidador disponible"
                : `${cantidad} cuidadores disponibles`;
        }

        // Actualizar contador
        if (contador) {
            contador.hidden = false;

            contador.textContent = cantidad === 0
                ? "No encontramos cuidadores con esos filtros. Prueba cambiando los criterios."
                : `${cantidad} resultados encontrados`;
        }
    }

})();



/* =========================================
   W51 - FORMULARIO DE REGISTRO DE CUIDADOR
========================================= */

(function () {
    const form = document.getElementById('w51-formulario');

    // Si la página no contiene W51, no ejecuta este código.
    if (!form) return;

    const aviso = document.getElementById('w51-aviso');
    const inputFoto = document.getElementById('w51-foto');
    const zonaFoto = document.getElementById('w51-zona-foto');
    const vista = document.getElementById('w51-vista-previa');
    const textoFoto = document.getElementById('w51-texto-foto');

    const MAX_BYTES = 5 * 1024 * 1024;
    const TIPOS = ['image/jpeg', 'image/png'];

    // Validaciones de los campos
    const reglas = {
        nombre: v =>
            v.length < 3
                ? 'Escribe tu nombre completo (mínimo 3 letras).'
                : !/^[\p{L}\s'.-]+$/u.test(v)
                    ? 'El nombre solo puede contener letras.'
                    : '',

        edad: v =>
            v === ''
                ? 'Indica tu edad.'
                : (!/^\d+$/.test(v) || +v < 18 || +v > 99)
                    ? 'Debes ser mayor de 18 años (entre 18 y 99).'
                    : '',

        zona: v =>
            v.length < 2
                ? 'Indica tu ciudad o barrio.'
                : '',

        servicio: v =>
            v === ''
                ? 'Selecciona un tipo de servicio.'
                : '',

        experiencia: v =>
            v.length < 20
                ? 'Cuéntanos un poco más (mínimo 20 caracteres).'
                : '',

        disponibilidad: v =>
            v.length < 3
                ? 'Indica tus días y horarios disponibles.'
                : '',

        contacto: v => {
            const correo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
            const telefono = /^\+?[\d\s-]{7,15}$/.test(v);

            return (correo || telefono)
                ? ''
                : 'Escribe un correo válido o un teléfono de 7 a 15 dígitos.';
        }
    };

    // Mostrar u ocultar errores
    function mostrarError(campoEl, mensaje) {
        const contenedor = campoEl.closest('.w51-campo');

        contenedor.classList.toggle('w51-invalido', !!mensaje);
        contenedor.querySelector('.w51-msg-error').textContent = mensaje;

        if (campoEl.setAttribute) {
            campoEl.setAttribute(
                'aria-invalid',
                mensaje ? 'true' : 'false'
            );
        }
    }

    // Validar un campo
    function validarCampo(nombre) {
        const el = form.elements[nombre];
        const mensaje = reglas[nombre](el.value.trim());

        mostrarError(el, mensaje);

        return mensaje === '';
    }

    // Validar fotografía
    function validarFoto() {
        const archivo = inputFoto.files[0];
        let mensaje = '';

        if (!archivo) {
            mensaje = 'Sube una foto tuya.';
        } else if (!TIPOS.includes(archivo.type)) {
            mensaje = 'El archivo debe ser JPG o PNG.';
        } else if (archivo.size > MAX_BYTES) {
            mensaje = 'La foto pesa más de 5MB. Elige una más ligera.';
        }

        mostrarError(inputFoto, mensaje);

        return mensaje === '';
    }

    // Validación al salir de cada campo
    Object.keys(reglas).forEach(nombre => {
        const el = form.elements[nombre];

        el.addEventListener('blur', () => {
            validarCampo(nombre);
        });

        el.addEventListener('input', () => {
            if (
                el.closest('.w51-campo')
                    .classList.contains('w51-invalido')
            ) {
                validarCampo(nombre);
            }
        });
    });

    // Vista previa de la fotografía
    inputFoto.addEventListener('change', () => {
        const archivo = inputFoto.files[0];

        if (
            archivo &&
            TIPOS.includes(archivo.type) &&
            archivo.size <= MAX_BYTES
        ) {
            vista.src = URL.createObjectURL(archivo);
            zonaFoto.classList.add('w51-con-foto');
            textoFoto.textContent = archivo.name;
        } else {
            zonaFoto.classList.remove('w51-con-foto');
            vista.removeAttribute('src');
            textoFoto.textContent =
                'Arrastra una foto o haz clic para subir';
        }

        validarFoto();
    });

    // Efecto visual al arrastrar una fotografía
    ['dragenter', 'dragover'].forEach(evento => {
        zonaFoto.addEventListener(evento, () => {
            zonaFoto.classList.add('arrastrando');
        });
    });

    ['dragleave', 'drop'].forEach(evento => {
        zonaFoto.addEventListener(evento, () => {
            zonaFoto.classList.remove('arrastrando');
        });
    });

    // Convertir fotografía a formato Data URL
    function leerComoDataURL(archivo) {
        return new Promise((resolve, reject) => {
            const lector = new FileReader();

            lector.onload = () => resolve(lector.result);
            lector.onerror = reject;

            lector.readAsDataURL(archivo);
        });
    }

    // Enviar formulario
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        aviso.className = 'w51-aviso';
        aviso.textContent = '';

        // Validar todos los campos
        const resultados = Object.keys(reglas).map(validarCampo);
        resultados.push(validarFoto());

        if (resultados.includes(false)) {
            aviso.className = 'w51-aviso w51-error';
            aviso.textContent =
                'Revisa los campos marcados en rojo: faltan datos o son incorrectos.';

            const primero = form.querySelector(
                '.w51-invalido input, .w51-invalido select, .w51-invalido textarea'
            );

            if (primero) primero.focus();

            return;
        }

        // Crear solicitud del cuidador
        let solicitud;

        try {
            solicitud = {
                id: Date.now(),
                fecha: new Date().toISOString(),
                nombre: form.elements.nombre.value.trim(),
                edad: Number(form.elements.edad.value),
                zona: form.elements.zona.value.trim(),
                servicio: form.elements.servicio.value,
                experiencia: form.elements.experiencia.value.trim(),
                disponibilidad: form.elements.disponibilidad.value.trim(),
                contacto: form.elements.contacto.value.trim(),
                foto: await leerComoDataURL(inputFoto.files[0])
            };
        } catch (error) {
            aviso.className = 'w51-aviso w51-error';
            aviso.textContent =
                'No pudimos procesar tu fotografía. Inténtalo de nuevo.';
            return;
        }

        // Guardar solicitud en el navegador
        try {
            const lista = JSON.parse(
                localStorage.getItem('woofly_cuidadores') || '[]'
            );

            lista.push(solicitud);

            localStorage.setItem(
                'woofly_cuidadores',
                JSON.stringify(lista)
            );

        } catch (error) {
            // Intentar guardar los datos sin la fotografía
            try {
                const lista = JSON.parse(
                    localStorage.getItem('woofly_cuidadores') || '[]'
                );

                lista.push({
                    ...solicitud,
                    foto: '(foto no guardada: sin espacio)'
                });

                localStorage.setItem(
                    'woofly_cuidadores',
                    JSON.stringify(lista)
                );

            } catch (error2) {
                aviso.className = 'w51-aviso w51-error';
                aviso.textContent =
                    'No pudimos guardar tu registro. Inténtalo de nuevo.';
                return;
            }
        }

        // Confirmación de registro
        console.log('Solicitud registrada:', solicitud);

        aviso.className = 'w51-aviso w51-ok';
        aviso.textContent =
            '¡Listo, ' + solicitud.nombre.split(' ')[0] +
            '! Registramos tu solicitud como cuidador.';

        form.reset();

        zonaFoto.classList.remove('w51-con-foto');
        vista.removeAttribute('src');

        textoFoto.textContent =
            'Arrastra una foto o haz clic para subir';

        form.querySelectorAll('.w51-invalido').forEach(campo => {
            campo.classList.remove('w51-invalido');
        });

        aviso.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
    });

})();
/* =========================================
   W16 - CTA: ELLOS LO NECESITAN
   Funcionalidades exclusivas de la sección W16
========================================= */

(function () {
    const seccionW16 = document.getElementById("w16");
    if (!seccionW16) return;

    const botonCta = seccionW16.querySelector(".w16-boton");
    if (botonCta) {
        botonCta.addEventListener("click", () => {
            sessionStorage.setItem("woofly-origen-cta", "w16");
        });
    }
})();

/* =========================================
   W28 - CANTIDAD DE CUIDADORES DISPONIBLES
   Funcionalidades exclusivas de la sección W28
========================================= */

(function () {
    const seccionW28 = document.getElementById("w28");
    const numeroEl = document.getElementById("w28-numero");
    const etiquetaEl = document.getElementById("w28-etiqueta");
    const contadorW27 = document.getElementById("w27-contador");
    const resultadosW27 = document.getElementById("w27-resultados");
    const formW27 = document.getElementById("w27-form-filtros");

    if (!seccionW28 || !numeroEl || !etiquetaEl) return;

    function actualizarCantidadW28() {
        const tarjetas = resultadosW27
            ? resultadosW27.querySelectorAll(".w27-tarjeta").length
            : 0;

        numeroEl.textContent = tarjetas;
        etiquetaEl.textContent =
            tarjetas === 1
                ? "cuidador disponible cerca de ti"
                : "cuidadores disponibles cerca de ti";
    }

    // Mostrar todos los cuidadores disponibles al cargar la página
    if (formW27) {
        formW27.dispatchEvent(new Event("submit", { cancelable: true }));
        actualizarCantidadW28();
    }

    // Actualizar automáticamente cada vez que cambien los resultados de búsqueda
    if (contadorW27) {
        const observador = new MutationObserver(actualizarCantidadW28);
        observador.observe(contadorW27, {
            childList: true,
            characterData: true,
            subtree: true
        });
    }
})();
// =================================
// W31 - MAPA DE UBICACIÓN INTERACTIVO
// =================================
document.addEventListener('DOMContentLoaded', () => {
    const mapa = document.getElementById('w31');
    if (!mapa) return;

    const deptos = mapa.querySelectorAll('.w31-depto');
    const selectZona = document.getElementById('w27-zona');
    const formFiltros = document.getElementById('w27-form-filtros');

    function seleccionarZonaMapa(zona) {
        deptos.forEach((depto) => {
            depto.classList.toggle('is-selected', depto.dataset.zona === zona);
        });
    }

    deptos.forEach((depto) => {
        depto.addEventListener('click', () => {
            const zonaClic = depto.dataset.zona;
            const nuevaZona = (selectZona && selectZona.value === zonaClic) ? '' : zonaClic;

            if (selectZona) {
                selectZona.value = nuevaZona;
            }
            seleccionarZonaMapa(nuevaZona);

            if (formFiltros) {
                formFiltros.dispatchEvent(new Event('submit', { cancelable: true }));
            }
        });
    });

    if (selectZona) {
        selectZona.addEventListener('change', () => {
            seleccionarZonaMapa(selectZona.value);
        });
    }
});


// Muestra la información de cuenta cuando la URL termina en #cuenta
function route() {
  document.body.classList.toggle("is-account", location.hash === "#cuenta");
}
window.addEventListener("hashchange", route);
route();

// Botones de la vista de cuenta (reemplaza el mensaje por tu navegación real)
document.querySelectorAll("[data-msg]").forEach(function (btn) {
  btn.addEventListener("click", function () {
    document.getElementById("msg").textContent = btn.dataset.msg;
  });
});


// W53: Tarjeta "Mi cuenta"
(function () {
    const seccion = document.getElementById("w53");
    if (!seccion) return;

    const tarjeta = seccion.querySelector(".w53-card");
    const volver = document.getElementById("w53-volver");
    const mensaje = document.getElementById("w53-msg");

    tarjeta.addEventListener("click", function (e) {
        e.preventDefault();
        seccion.classList.add("is-account");
    });

    volver.addEventListener("click", function (e) {
        e.preventDefault();
        seccion.classList.remove("is-account");
        mensaje.textContent = "";
    });

    seccion.querySelectorAll("[data-msg]").forEach(function (btn) {
        btn.addEventListener("click", function () {
            mensaje.textContent = btn.dataset.msg;
        });
    });
})();

// W59: "Elige con confianza"
(function () {
    var abrir = document.getElementById("confianza-abrir");
    var cerrar = document.getElementById("confianza-cerrar");
    var panel = document.getElementById("confianza-tips");
    if (!abrir || !cerrar || !panel) return;

    function mostrar(visible) {
        panel.classList.toggle("abierto", visible);
        abrir.setAttribute("aria-expanded", visible);
        if (visible) {
            panel.focus();
            panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } else {
            abrir.focus();
        }
    }

    abrir.addEventListener("click", function (e) {
        e.preventDefault();
        mostrar(!panel.classList.contains("abierto"));
    });

    cerrar.addEventListener("click", function () {
        mostrar(false);
    });
})();

//  W60:"Prepara tu reserva"
// Tarjeta "Prepara tu reserva"
(function () {
    var abrir = document.getElementById("reserva-abrir");
    var cerrar = document.getElementById("reserva-cerrar");
    var panel = document.getElementById("reserva-tips");
    if (!abrir || !cerrar || !panel) return;

    function mostrar(visible) {
        panel.classList.toggle("abierto", visible);
        abrir.setAttribute("aria-expanded", visible);
        if (visible) {
            panel.focus();
            panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } else {
            abrir.focus();
        }
    }

    abrir.addEventListener("click", function (e) {
        e.preventDefault();
        mostrar(!panel.classList.contains("abierto"));
    });

    cerrar.addEventListener("click", function () {
        mostrar(false);
    });
})();