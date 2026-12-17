import * as THREE from "three";
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

gsap.registerPlugin(ScrollTrigger);

// 1. CENÁRIO E CÂMERA (mantendo o FOV 40 e Z = 15 originais)
const cena = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 1000);

function atualizarCamera() {
    const isMobile = window.innerWidth <= 767;
    // No celular afasta um pouco a câmera para a abelha não ocupar a tela toda
    camera.position.z = isMobile ? 25 : 15;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
}
atualizarCamera();

// 2. RENDERIZADOR
const renderizador = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderizador.setSize(window.innerWidth, window.innerHeight);
renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.querySelector(".bee").appendChild(renderizador.domElement);

// 3. ILUMINAÇÃO
const ambientLight = new THREE.AmbientLight("white", 0.7);
const directionalLight = new THREE.DirectionalLight("white", 3);
directionalLight.position.set(-3, 4, 5);
cena.add(ambientLight, directionalLight);

// 4. CARREGAMENTO DA ABELHA
let bee;
let mixer;
const clock = new THREE.Clock();

const loader = new GLTFLoader();
loader.load("assets/bee.glb", (ObjectBee) => {
    bee = ObjectBee.scene;

    // Grupo pai para separar o movimento do Scroll da flutuação contínua
    const beeWrapper = new THREE.Group();
    beeWrapper.add(bee);
    cena.add(beeWrapper);

    // Animação nativa das asas
    if (ObjectBee.animations && ObjectBee.animations.length > 0) {
        mixer = new THREE.AnimationMixer(bee);
        const action = mixer.clipAction(ObjectBee.animations[0]);
        action.timeScale = 1.4; // Bater de asas um pouco mais vivo
        action.play();
    }

    // Flutuação orgânica constante (sobe/desce e balança levemente o corpo)
    gsap.to(bee.position, {
        y: "+=0.6",
        duration: 1.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
    });

    gsap.to(bee.rotation, {
        z: 0.08,
        duration: 1.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
    });

    animarVoo(beeWrapper);
});

// 5. TRAJETÓRIA DE VOO NAS 3 SEÇÕES (GSAP + ScrollTrigger)
function animarVoo(alvo) {
    ScrollTrigger.getAll().forEach(t => t.kill());

    const isMobile = window.innerWidth <= 767;

    // Posição inicial exata da sua cena (Seção 1 - direita, olhando para a esquerda)
    gsap.set(alvo.position, {
        x: isMobile ? 7 : 15,
        y: isMobile ? -4 : -6,
        z: -16
    });
    gsap.set(alvo.rotation, {
        x: 0.1,
        y: 2.6,
        z: 0
    });

    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: ".maindiv",
            start: "top top",
            end: "bottom bottom",
            scrub: 1.8 // Suavidade/inércia ao rolar
        }
    });

    // Trecho 1 -> Seção 2: Voa para a esquerda e vira o rosto para a direita
    tl.to(alvo.position, {
        x: isMobile ? -6 : -11,
        y: isMobile ? -2 : -3,
        z: -14, // Aproxima levemente
        ease: "power1.inOut"
    }, 0)
    .to(alvo.rotation, {
        y: 3.65,  // Gira suavemente para olhar para os textos da direita
        x: 0.15,
        z: -0.15, // Inclina o corpo na curva
        ease: "power1.inOut"
    }, 0)

    // Trecho 2 -> Seção 3: Volta para o centro/direita e nivela o voo
    .to(alvo.position, {
        x: isMobile ? 0 : 9,
        y: isMobile ? -7 : -5.5,
        z: -15,
        ease: "power1.inOut"
    }, 0.5)
    .to(alvo.rotation, {
        y: isMobile ? 3.14 : 2.75,
        x: 0.05,
        z: 0,
        ease: "power1.inOut"
    }, 0.5);
}

// 6. LOOP DE RENDERIZAÇÃO
function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    if (mixer) mixer.update(delta);
    renderizador.render(cena, camera);
}
animate();

// 7. RESPONSIVIDADE AO REDIMENSIONAR A JANELA
window.addEventListener("resize", () => {
    atualizarCamera();
    renderizador.setSize(window.innerWidth, window.innerHeight);
    if (bee && bee.parent) {
        animarVoo(bee.parent);
    }
});