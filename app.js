// Referencias a elementos del DOM
const openCameraBtn = document.getElementById('openCamera');
const switchCameraBtn = document.getElementById('switchCamera');
const cameraContainer = document.getElementById('cameraContainer');
const video = document.getElementById('video');
const takePhotoBtn = document.getElementById('takePhoto');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const photoGallery = document.getElementById('photoGallery');
const closeCameraBtn = document.getElementById('closeCamera'); // Nueva referencia

let stream = null;
let facingMode = 'environment'; // Inicialmente usar cámara trasera

// Función para verificar si hay múltiples cámaras
async function checkMultipleCameras() {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoDevices = devices.filter(device => device.kind === 'videoinput');
    switchCameraBtn.style.display = videoDevices.length > 1 ? 'block' : 'none';
}

async function openCamera() {
    try {
        await checkMultipleCameras();

        const constraints = {
            video: {
                facingMode: { ideal: facingMode },
                width: { ideal: 1280 },
                height: { ideal: 720 }
            }
        };

        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }

        stream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = stream;

        cameraContainer.style.display = 'block';
        openCameraBtn.textContent = 'Cámara Abierta';
        openCameraBtn.disabled = true;
        closeCameraBtn.style.display = 'block'; // Mostrar botón de cerrar

        // Ajustar el tamaño del canvas al video
        video.onloadedmetadata = () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
        };

        console.log('Cámara abierta exitosamente');
    } catch (error) {
        console.error('Error al acceder a la cámara:', error);
        alert('No se pudo acceder a la cámara. Asegúrate de dar permisos.');
    }
}

function takePhoto() {
    if (!stream) {
        alert('Primero debes abrir la cámara');
        return;
    }

    // Dibujar el frame actual en el canvas
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convertir a imagen y agregar a la galería
    const imageUrl = canvas.toDataURL('image/jpeg');
    addPhotoToGallery(imageUrl);
}

function addPhotoToGallery(imageUrl) {
    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = 'Foto capturada';
    photoGallery.insertBefore(img, photoGallery.firstChild); // Insertar al inicio
}

function closeCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
        video.srcObject = null;
        cameraContainer.style.display = 'none';
        openCameraBtn.textContent = 'Abrir Cámara';
        openCameraBtn.disabled = false;
        closeCameraBtn.style.display = 'none'; // Ocultar botón de cerrar
        console.log('Cámara cerrada');
    }
}

// Función para cambiar entre cámaras
async function switchCamera() {
    facingMode = facingMode === 'environment' ? 'user' : 'environment';
    await openCamera(); // Reabrir la cámara con la nueva configuración
}

// Event listeners
openCameraBtn.addEventListener('click', openCamera);
takePhotoBtn.addEventListener('click', takePhoto);
switchCameraBtn.addEventListener('click', switchCamera);
closeCameraBtn.addEventListener('click', closeCamera); // Nuevo listener

// Limpiar stream cuando el usuario cierra o navega fuera de la página
window.addEventListener('beforeunload', closeCamera);