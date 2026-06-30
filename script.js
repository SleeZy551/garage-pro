document.addEventListener('DOMContentLoaded', () => {
  const toastContainer = document.getElementById('toast-container');

  function showToast(message, type = 'info', duration = 4500) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('show'));

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 350);
    }, duration);
  }

  function pedirConfirmacion(mensaje, onConfirm) {
    const modalBody = document.getElementById('confirmModalBody');
    const confirmBtn = document.getElementById('confirmModalBtn');
    modalBody.textContent = mensaje;

    const handler = () => {
      onConfirm();
      $('#confirmModal').modal('hide');
      confirmBtn.removeEventListener('click', handler);
    };

    confirmBtn.addEventListener('click', handler);
    $('#confirmModal').modal('show');
  }

  let carrito = JSON.parse(localStorage.getItem('garage_carrito')) || [];

  const productoSelect = document.getElementById('producto-select');
  const seguroCheck = document.getElementById('seguro-check');
  const urgenciaCheck = document.getElementById('urgencia-check');
  const carritoList = document.getElementById('carrito-list');
  const totalMontoSpan = document.getElementById('total-monto');
  const btnAgregar = document.getElementById('btn-agregar');
  const btnPagar = document.getElementById('btn-pagar');
  const btnVaciar = document.getElementById('btn-vaciar');
  const cartBadge = document.getElementById('cart-badge');

  function obtenerNombreProducto(valor) {
    if (valor === '65000') return 'Amortiguador Reforzado';
    if (valor === '250000') return 'Pintura de Capó';
    return 'Motor Rectificado';
  }

  function obtenerEnvioSeleccionado() {
    const radio = document.querySelector('input[name="entrega"]:checked');
    return radio ? radio.value : '0';
  }

  function calcularTotal() {
    return carrito.reduce((suma, item) => suma + item.precioFinal, 0);
  }

  function persistirCarrito() {
    localStorage.setItem('garage_carrito', JSON.stringify(carrito));
  }

  function actualizarBadgeCarrito(animar) {
    if (carrito.length > 0) {
      cartBadge.textContent = carrito.length;
      cartBadge.style.display = 'inline-block';
    } else {
      cartBadge.style.display = 'none';
    }
    if (animar) {
      cartBadge.classList.remove('bump');
      void cartBadge.offsetWidth;
      cartBadge.classList.add('bump');
      setTimeout(() => cartBadge.classList.remove('bump'), 300);
    }
  }

  function renderCarrito(animarBadge = false) {
    carritoList.innerHTML = '';

    if (carrito.length === 0) {
      carritoList.innerHTML = '<li class="list-group-item text-muted">Aún no agregas productos o servicios.</li>';
    } else {
      carrito.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'list-group-item';
        li.innerHTML = `${item.detalle} - <strong>$${item.precioFinal.toLocaleString('es-CL')}</strong>`;
        carritoList.appendChild(li);
      });
    }

    const total = calcularTotal();
    totalMontoSpan.textContent = `$${total.toLocaleString('es-CL')}`;
    actualizarBadgeCarrito(animarBadge);
  }

  function añadirVenta() {
    const precioBase = parseInt(productoSelect.value, 10);
    const costoEnvio = parseInt(obtenerEnvioSeleccionado(), 10);
    let extras = 0;
    if (seguroCheck.checked) extras += 5000;
    if (urgenciaCheck.checked) extras += 20000;

    const nuevoItem = {
      detalle: obtenerNombreProducto(productoSelect.value),
      precioFinal: precioBase + costoEnvio + extras,
    };

    carrito.push(nuevoItem);
    persistirCarrito();
    renderCarrito(true);
    showToast(`"${nuevoItem.detalle}" agregado al carrito.`, 'success', 3000);
  }

  function procesarPago() {
    const total = calcularTotal();
    if (total > 0) {
      showToast(
        `💸 Procesando su pago por $${total.toLocaleString('es-CL')}. ¡Gracias por preferir nuestro taller! Será redirigido a la pasarela de pago.`,
        'success',
        6000
      );
      carrito = [];
      persistirCarrito();
      renderCarrito();
    } else {
      showToast('El carrito está vacío. Agregue un producto o servicio antes de pagar.', 'warning');
    }
  }

  function limpiarCarrito() {
    if (carrito.length === 0) {
      showToast('El carrito ya está vacío.', 'info', 3000);
      return;
    }
    pedirConfirmacion('¿Estás seguro de que deseas vaciar el carrito?', () => {
      carrito = [];
      persistirCarrito();
      renderCarrito();
      showToast('Carrito vaciado correctamente.', 'info', 3000);
    });
  }

  btnAgregar.addEventListener('click', añadirVenta);
  btnPagar.addEventListener('click', procesarPago);
  btnVaciar.addEventListener('click', limpiarCarrito);

  renderCarrito();

  let listaClientes = JSON.parse(localStorage.getItem('garage_clientes')) || [];
  let editingIndex = null;

  const formCliente = document.getElementById('form-cliente');
  const inputRut = document.getElementById('cliente-rut');
  const inputNombre = document.getElementById('cliente-nombre');
  const inputEmail = document.getElementById('cliente-email');
  const inputFechaNac = document.getElementById('cliente-fecha-nac');
  const inputComentario = document.getElementById('cliente-comentario');
  const formTitle = document.getElementById('form-cliente-title');
  const btnSubmitCliente = document.getElementById('btn-submit-cliente');
  const tablaClientesBody = document.getElementById('tabla-clientes-body');

  function persistirClientes() {
    localStorage.setItem('garage_clientes', JSON.stringify(listaClientes));
  }

  function calcularEdad(fechaNacimiento) {
    const hoy = new Date();
    const cumpleanos = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - cumpleanos.getFullYear();
    const mes = hoy.getMonth() - cumpleanos.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < cumpleanos.getDate())) {
      edad--;
    }
    return edad;
  }

  function validarRutChileno(rutCompleto) {
    let rutLimpio = rutCompleto.replace(/\./g, '').replace(/-/g, '').trim().toUpperCase();
    if (rutLimpio.length < 8) return false;
    let cuerpo = rutLimpio.slice(0, -1);
    let dv = rutLimpio.slice(-1);
    let suma = 0;
    let multiplo = 2;
    for (let i = cuerpo.length - 1; i >= 0; i--) {
      suma += multiplo * parseInt(cuerpo.charAt(i), 10);
      multiplo = multiplo < 7 ? multiplo + 1 : 2;
    }
    let dvEsperado = 11 - (suma % 11);
    let dvEsperadoStr;
    if (dvEsperado === 11) dvEsperadoStr = '0';
    else if (dvEsperado === 10) dvEsperadoStr = 'K';
    else dvEsperadoStr = dvEsperado.toString();
    return dv === dvEsperadoStr;
  }

  function formatearRut(valorCrudo) {
    let limpio = valorCrudo.replace(/[^0-9kK]/g, '').toUpperCase();
    if (limpio.length === 0) return '';
    if (limpio.length === 1) return limpio;
    let cuerpo = limpio.slice(0, -1);
    const dv = limpio.slice(-1);
    cuerpo = cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${cuerpo}-${dv}`;
  }

  function encriptarDato(texto) {
    let resultado = '';
    for (let i = 0; i < texto.length; i++) {
      let codigo = texto.charCodeAt(i);
      resultado += String.fromCharCode(codigo + 3);
    }
    return resultado.split('').reverse().join('');
  }

  inputRut.addEventListener('input', () => {
    const cursorAlFinal = inputRut.selectionStart === inputRut.value.length;
    inputRut.value = formatearRut(inputRut.value);
    if (cursorAlFinal) {
      inputRut.setSelectionRange(inputRut.value.length, inputRut.value.length);
    }

    inputRut.classList.remove('input-valid', 'input-invalid');
    if (inputRut.value.length >= 3) {
      inputRut.classList.add(validarRutChileno(inputRut.value) ? 'input-valid' : 'input-invalid');
    }
  });

  function resetFormCliente() {
    formCliente.reset();
    inputRut.classList.remove('input-valid', 'input-invalid');
    editingIndex = null;
    formTitle.textContent = 'Nuevo Registro';
    btnSubmitCliente.textContent = 'Registrar Cliente';
  }

  function renderClientesTable() {
    tablaClientesBody.innerHTML = '';

    if (listaClientes.length === 0) {
      tablaClientesBody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">No hay clientes en esta sesión.</td></tr>';
      return;
    }

    listaClientes.forEach((cte, index) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${cte.rut}</td>
        <td>${cte.nombre}</td>
        <td>${cte.edad} años</td>
        <td>
          <button class="btn btn-xs btn-warning btn-editar" data-index="${index}" style="margin-right: 5px">Editar</button>
          <button class="btn btn-xs btn-danger btn-eliminar" data-index="${index}">Eliminar</button>
        </td>
      `;
      tablaClientesBody.appendChild(tr);
    });

    tablaClientesBody.querySelectorAll('.btn-editar').forEach((btn) => {
      btn.addEventListener('click', () => cargarClienteParaEditar(parseInt(btn.dataset.index, 10)));
    });
    tablaClientesBody.querySelectorAll('.btn-eliminar').forEach((btn) => {
      btn.addEventListener('click', () => eliminarCliente(parseInt(btn.dataset.index, 10)));
    });
  }

  function guardarCliente(e) {
    e.preventDefault();

    if (inputNombre.value.trim().length < 3) {
      showToast('Por favor, ingresa un nombre válido (mínimo 3 letras).', 'warning');
      return;
    }
    if (!validarRutChileno(inputRut.value)) {
      showToast('El RUT ingresado no es válido. Verifique el dígito verificador.', 'warning');
      inputRut.classList.add('input-invalid');
      return;
    }
    const edadCalculada = calcularEdad(inputFechaNac.value);
    if (isNaN(edadCalculada) || edadCalculada < 18) {
      showToast('El cliente debe ser mayor de edad (18 años) para registrar una orden.', 'warning');
      return;
    }

    const comentarioCifrado = encriptarDato(inputComentario.value);
    const datosCliente = {
      rut: inputRut.value,
      nombre: inputNombre.value,
      email: inputEmail.value,
      fechaNac: inputFechaNac.value,
      edad: edadCalculada,
      tokenSeguimiento: comentarioCifrado,
    };

    if (editingIndex === null) {
      listaClientes.push(datosCliente);
      showToast('¡Cliente registrado con éxito en el sistema!', 'success');
    } else {
      listaClientes[editingIndex] = datosCliente;
      showToast('¡Datos del cliente actualizados correctamente!', 'success');
    }

    persistirClientes();
    renderClientesTable();
    resetFormCliente();
  }

  function cargarClienteParaEditar(index) {
    editingIndex = index;
    const cte = listaClientes[index];
    inputRut.value = cte.rut;
    inputNombre.value = cte.nombre;
    inputEmail.value = cte.email;
    inputFechaNac.value = cte.fechaNac;
    inputComentario.value = '';
    inputRut.classList.remove('input-valid', 'input-invalid');
    inputRut.classList.add('input-valid');
    formTitle.textContent = `Modificar Registro N° ${index + 1}`;
    btnSubmitCliente.textContent = 'Actualizar Datos';
    formCliente.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function eliminarCliente(index) {
    pedirConfirmacion('¿Estás seguro de remover este cliente permanentemente?', () => {
      listaClientes.splice(index, 1);
      persistirClientes();
      renderClientesTable();
      showToast('Cliente eliminado del sistema.', 'info', 3000);
      if (editingIndex === index) resetFormCliente();
    });
  }

  formCliente.addEventListener('submit', guardarCliente);
  renderClientesTable();

  let valoresApi = { uf: 0, euro: 0, utm: 0 };
  let isOffline = false;

  const estadoOfflineSpan = document.getElementById('estado-offline');
  const valorUfP = document.getElementById('valor-uf');
  const valorEuroP = document.getElementById('valor-euro');
  const valorUtmP = document.getElementById('valor-utm');
  const montoApiInput = document.getElementById('monto-api');
  const monedaApiSelect = document.getElementById('moneda-api');
  const btnCalcular = document.getElementById('btn-calcular');
  const resultadoClpSpan = document.getElementById('resultado-clp');

  function mostrarCargandoIndicadores() {
    [valorUfP, valorEuroP, valorUtmP].forEach((el) => {
      el.textContent = 'Cargando...';
      el.classList.add('text-loading');
    });
  }

  function renderIndicadores() {
    [valorUfP, valorEuroP, valorUtmP].forEach((el) => el.classList.remove('text-loading'));
    valorUfP.textContent = `$${valoresApi.uf.toLocaleString('es-CL')}`;
    valorEuroP.textContent = `$${valoresApi.euro.toLocaleString('es-CL')}`;
    valorUtmP.textContent = `$${valoresApi.utm.toLocaleString('es-CL')}`;
    estadoOfflineSpan.textContent = isOffline ? '(Modo Offline activo)' : '';
  }

  async function cargarIndicadores() {
    mostrarCargandoIndicadores();
    try {
      const respuesta = await fetch('https://www.mindicador.cl/api');
      if (!respuesta.ok) throw new Error();
      const data = await respuesta.json();
      valoresApi = {
        uf: data.uf.valor,
        euro: data.euro.valor,
        utm: data.utm.valor,
      };
      isOffline = false;
    } catch (error) {
      console.error('Conexión API fallida, activando modo offline:', error);
      isOffline = true;
      valoresApi = { uf: 38500, euro: 1010, utm: 66200 };
      showToast('No se pudo conectar con la API de indicadores; usando valores de referencia.', 'warning', 5000);
    }
    renderIndicadores();
  }

  function calcularConversionApi() {
    const montoApi = parseFloat(montoApiInput.value);
    if (isNaN(montoApi) || montoApi <= 0) {
      showToast('Por favor ingrese un monto válido mayor a cero.', 'warning');
      return;
    }
    const valorDivisa = valoresApi[monedaApiSelect.value];
    const resultadoClp = montoApi * valorDivisa;
    resultadoClpSpan.textContent = `$${Math.round(resultadoClp).toLocaleString('es-CL')} CLP`;
  }

  btnCalcular.addEventListener('click', calcularConversionApi);

  cargarIndicadores();

  function initScrollReveal() {
    const elementos = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      elementos.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    elementos.forEach((el) => observer.observe(el));
  }

  function initScrollSpy() {
    const idsSecciones = ['myPage', 'nosotros', 'ventas', 'contact', 'indicadores-api', 'diagramas'];
    const secciones = idsSecciones.map((id) => document.getElementById(id)).filter(Boolean);
    const navLinks = document.querySelectorAll('.navbar-nav a[href^="#"]');

    function actualizarLinkActivo() {
      const posicionActual = window.scrollY + 120;
      let actual = secciones[0] ? secciones[0].id : '';
      secciones.forEach((sec) => {
        if (sec.offsetTop <= posicionActual) actual = sec.id;
      });
      navLinks.forEach((link) => {
        link.classList.toggle('active-link', link.getAttribute('href') === `#${actual}`);
      });
    }

    window.addEventListener('scroll', actualizarLinkActivo, { passive: true });
    actualizarLinkActivo();
  }

  function initBackToTop() {
    const btnBackTop = document.getElementById('btn-back-top');
    window.addEventListener(
      'scroll',
      () => {
        btnBackTop.classList.toggle('show', window.scrollY > 420);
      },
      { passive: true }
    );
    btnBackTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  initScrollReveal();
  initScrollSpy();
  initBackToTop();
});
