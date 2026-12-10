// chumchum.mjs — Chum Chum (Fanboy & Chum Chum): cabeza gigante esponjosa, cuerpo rechoncho y energía desbordada.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma } from '../base.mjs';

export const ficha = {
  id: 'chumchum',
  nombre: 'Chum Chum',
  bio: 'Hiperactivo, inocente y obsesionado con los chupachups, los videojuegos y las aventuras absurdas con Fanboy.',
  altura: 1.0,
};

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);

  // Paleta fiel al personaje original
  const ROSA_CUERPO = '#ff85b8';
  const ROSA_ALG = '#ff9bc6';
  const ROSA_CLARO = '#ffc6e0';
  const AZUL_CAMISETA = '#3996f3';
  const AZUL_PANTALON = '#244b8a';
  const ROJO_ZAPATO = '#e63946';
  const BLANCO = '#ffffff';
  const OSCURO = '#1b2232';

  // Cuerpo bajito y rechoncho con camiseta azul, pantalón azul oscuro, guantes blancos y zapatillas rojas
  const B = cuerpo(E, {
    piel: ROSA_CUERPO,
    ropa: AZUL_CAMISETA,
    pantalon: AZUL_PANTALON,
    zapato: ROJO_ZAPATO,
    suela: BLANCO,
    cordones: BLANCO,
    guantes: BLANCO,
    sinCuello: true,
    ancho: 1.18,
    grosorBrazo: 1.28,
    hombroY: 0.34,
    hombroX: 0.16,
  });

  // Torso compacto, redondeado y algo barriguita/esponjoso bajo la camiseta
  B.ropa.elipsoide([0, 0.27, 0.01], [0.165, 0.125, 0.145], { k: 0.032 });
  B.piel.elipsoide([0, 0.23, 0.035], [0.13, 0.075, 0.11], { k: 0.025 });

  // Cabeza desproporcionadamente grande y ligeramente achatada en alto, muy ancha y esponjosa
  const F = cabeza(E, B.piel, { y: 0.63, R: [0.265, 0.205, 0.225], nariz: false });
  const C = F.c;

  // Mechones y bultos esponjosos de algodón de azúcar (copete central, laterales y nuca)
  const alg = E.pieza('algodon', 'pelo', { resolucion: res(0.0045) }).pincel({
    color: ROSA_ALG,
    tex: 'liso',
    k: 0.028,
  });
  // Copete / nube superior
  alg.esfera(suma(C, [0, 0.185, -0.01]), 0.105, { color: ROSA_CLARO });
  alg.esfera(suma(C, [-0.055, 0.165, 0.015]), 0.082, { color: ROSA_CLARO });
  alg.esfera(suma(C, [0.055, 0.165, 0.015]), 0.082, { color: ROSA_CLARO });
  // Laterales redondeados de la cabeza
  alg.esfera(suma(C, [-0.205, 0.04, 0.0]), 0.088, {});
  alg.esfera(suma(C, [0.205, 0.04, 0.0]), 0.088, {});
  // Nuca esponjosa
  alg.esfera(suma(C, [0, 0.04, -0.195]), 0.105, {});

  // Chupachups clásico en lo alto de la cabeza: palito blanco + caramelo con espiral roja
  const caramelo = E.pieza('caramelo', 'piel', { resolucion: res(0.0028) }).pincel({
    color: '#fff4d6',
    tex: 'liso',
    k: 0.003,
  });
  const baseChupa = suma(C, [0, 0.245, -0.01]);
  const puntaChupa = suma(C, [0, 0.345, -0.01]);
  const centroCaramelo = suma(C, [0, 0.382, -0.01]);

  caramelo.cono(baseChupa, puntaChupa, 0.009, 0.009, { color: BLANCO });
  caramelo.esfera(centroCaramelo, 0.046, { color: '#fff8e7' });
  // Anillos/espiral simulada en rojo intenso sobre el caramelo
  caramelo.toro(centroCaramelo, 0.031, 0.008, { color: ROJO_ZAPATO });
  caramelo.toro(suma(centroCaramelo, [0, 0.006, 0.004]), 0.016, 0.007, { color: ROJO_ZAPATO });

  // Cara muy expresiva: ojos grandes y separados, cejas finas y sonrisa amplia y simpática
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, {
    sep: 0.098,
    y: 0.025,
    ancho: 0.044,
    alto: 0.054,
    iris: OSCURO,
  });
  cejas(P.rasgos, F, {
    y: 0.092,
    sep: 0.098,
    alza: 0.014,
    grosor: 0.0075,
    color: '#7a1f4b',
  });
  boca(P.boca, F, {
    y: -0.072,
    tipo: 'abierta',
    ancho: 0.058,
  });
  mofletes(B.piel, F, {
    sep: 0.155,
    y: -0.022,
    color: '#ff5c9d',
  });

  esqueleto(E, B.J, B.P, {
    tope: 1.0,
    cabezaPiezas: ['algodon', 'caramelo'],
  });

  return E;
}