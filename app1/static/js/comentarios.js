function cargarPub(idPub)
{
    fetch(`/devolverPublicacion/?idPub=${idPub}`)
    .then(response => response.json())
    .then(data => {
        console.log(data)
        document.getElementById('tituloPub').innerHTML = data.titulo
        document.getElementById('autorPub').innerHTML = data.autor
        document.getElementById('descripcionPub').innerHTML = data.descripcion
        document.getElementById('idPublicacion').value = idPub
        imgDiv = document.getElementById('imagenPub')
        imgDiv.innerHTML = ''
        imgDiv.innerHTML = `<img src="${data.imagen}" class="img-fluid rounded" style="max-height: 300px;">`
        seccionComentarios = document.getElementById('comentariosTotales')
        seccionComentarios.innerHTML = ''

        if (data.datosComentario.length === 0)
        {
            seccionComentarios.innerHTML = `<p class='text-muted text-center'>Aun no hay comentarios</p>`
        }

        for (comenInfo of data.datosComentario)
        {
            /*SE AGREGA ESTA SECCION PARA RESPUESTA A COMENTARIOS*/
            bloqueComentario = `
            <div class='border-bottom mb-3 pb-2' id='bloque-${comenInfo.id}'>
                <strong>${comenInfo.autor}</strong><br>
                <p>${comenInfo.descripcion}</p>
                <button class='btn btn-sm btn-outline-secondary' onclick='mostrarFormularioRespuesta(${comenInfo.id}, ${idPub})'>
                    <i class="fa-solid fa-reply"></i> Responder
                </button>
            </div>
            `;

            // PREGUNTA 3 - AGREGAR LAS RESPUESTAS A LOS COMENTARIOS
            /*AGREGANDO RESPUESTAS DE COMENTARIOS */
            
            if (Array.isArray(comenInfo.respuestas) && comenInfo.respuestas.length > 0) {
                let bloqueRespuestas = `<div class="ms-4 mt-2">`;
                for (const r of comenInfo.respuestas) {
                    bloqueRespuestas += `
                    <div class="border-start ps-3 mb-2">
                        <div class="d-flex align-items-center gap-2">
                        <i class="fa-solid fa-reply text-muted"></i>
                        <strong>${r.autor}</strong>
                        <small class="text-muted ms-2">${r.fecha || ""}</small>
                        </div>
                        <p class="mb-1">${r.descripcion}</p>
                    </div>
                    `;
                }
                bloqueRespuestas += `</div>`;
                bloqueComentario += bloqueRespuestas;
            }

            // ITERAR EN EL ATRIBUTO comenInfo.respuestas
            // CREAR EL BLOQUE HTML CON LA INFORMACION DE LA RESPUESTA
            // ANEXAR ESE BLOQUE AL OBJETO bloqueComentario


            /* FIN DE RESPUESTAS DE COMENTARIOS */

            seccionComentarios.innerHTML += bloqueComentario

        }
    })
}

function enviarComentario()
{
    comentarioUsuario = document.getElementById('comentarioUsuario')
    idPublicacion = document.getElementById('idPublicacion').value

    if(comentarioUsuario.value.trim() === "")
    {
        alert("Por favor escriba un comentario")
        return;
    }

    datos = {
        'comentario':comentarioUsuario.value,
        'idPublicacion':idPublicacion
    }

    fetch('/publicarComentario/',{
        method: 'POST',
        headers: {
            "X-Requested-With": "XMLHttpRequest",
            "X-CSRFToken": getCookie("csrftoken")
        },
        body: JSON.stringify(datos)
    })
    .then(response => response.json())
    .then(data => {
        comentarioUsuario.value = ''
        console.log(data)
        cargarPub(idPublicacion)
    })

}


function getCookie(name)
{
    let cookieValue = null;
    if (document.cookie && document.cookie !== "")
    {
        const cookies = document.cookie.split(";");
        for (let i = 0; i < cookies.length; i++)
        {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + "="))
            {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}


/* FUNCIONES PARA CREAR RESPUESTAS A COMENTARIOS - EXAMEN FINAL */
function mostrarFormularioRespuesta(idComentario, idPublicacion) {

    // CAPTURA EL CONTENEDOR EN DONDE SE IMPLEMENTARA EL NUEVO FORMULARIO
    const contenedor = document.getElementById(`bloque-${idComentario}`);

    // SI YA EXISTE EL FORMULARIO, SE ELIMINA (TOGGLE)
    const existente = contenedor.querySelector('.form-respuesta');
    if (existente) {
        existente.remove();
        return;
    }

    // PREGUNTA 1 - CREAR EL FORMULARIO CON EL ESPACIO DE TEXTO Y EL BOTON PARA PODER ENVIAR LA RESPUESTA HACIA EL BACKEND
    // TENER EN CUENTA QUE PARA CAPTURAR EL TEXTO DEL COMENTARIO EL ESPACIO DE TEXTO CREADO DEBE TENER UN ID: "respuesta-${idComentario}"
    // EL BOTON A IMPLEMENTAR DEBE TENER ANEXADO COMO EVENTO ONCLICK LA FUNCION enviarRespuesta(<id del comentario>,<id de la publicacion>)
    const formHTML = `
        <div class="form-respuesta mt-2">
            <div class="input-group">
                <textarea id="respuesta-${idComentario}" class="form-control" rows="2"
                placeholder="Escribe tu respuesta..."></textarea>
                <button class="btn btn-primary" onclick="enviarRespuesta(${idComentario}, ${idPublicacion})">
                    <i class="fa-solid fa-paper-plane"></i> Responder
                </button>
            </div>
        </div>
    `;

    // SE INSERTA EL FORMULARIO CREADO POR EL USUARIO
    contenedor.insertAdjacentHTML('beforeend', formHTML);
}


function enviarRespuesta(idComentario, idPublicacion) {
    // Capturar el textarea que creamos en mostrarFormularioRespuesta
    const area = document.getElementById(`respuesta-${idComentario}`);
    if (!area) return; // seguridad

    const texto = area.value.trim();

    // Validar texto no vacío (uso de .trim() como pide el enunciado)
    if (texto === "") {
        alert("Por favor escribe una respuesta válida.");
        area.focus();
        return;
    }

    // Armar el JSON con los campos solicitados
    const datos = {
        idComentario: idComentario,
        idPublicacion: idPublicacion,
        texto: texto
    };

    // Enviar al backend (POST) a /publicarRespuestaComentario/
    // Headers según tu estilo actual: X-Requested-With + CSRF
    fetch('/publicarRespuestaComentario/', {
        method: 'POST',
        headers: {
            "X-Requested-With": "XMLHttpRequest",
            "X-CSRFToken": getCookie("csrftoken"),
            "Content-Type": "application/json"
        },
        body: JSON.stringify(datos)
    })
        .then(async r => {
            const resp = await r.json().catch(() => ({}));
            if (!r.ok || resp.status !== 'ok') {
                throw new Error(resp.error || 'No se pudo guardar la respuesta.');
            }
            return resp;
        })
        .then(() => {
            area.value = '';
            cargarPub(idPublicacion);
        })
        .catch(err => {
            console.error(err);
            alert(err.message);
        });
}
