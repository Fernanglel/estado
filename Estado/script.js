class Estado {
    constructor(nombre) {
        this.nombre = nombre;
    }
    siguiente(pluma) {}
}

// ===== UTIL =====

function sonido(id) {
    document.getElementById(id).play();
}

function semaforo(color) {
    document.querySelectorAll(".luz").forEach(l => l.classList.remove("activo"));
    document.querySelector("." + color).classList.add("activo");
}

function moverAuto() {
    let auto = document.getElementById("auto");
    auto.style.left = "-60px";
    auto.style.opacity = "1";

    let pos = -60;
    let i = setInterval(() => {
        pos += 5;
        auto.style.left = pos + "px";

        if (pos > 350) {
            auto.style.opacity = "0"; // desaparece
        }

        if (pos > 400) clearInterval(i);
    }, 40);
}

class SistemaActivo extends Estado {
    constructor() { super("Sistema Activo"); }

    siguiente(p) {
        p.setEstado(new EsperandoVehiculo());
    }
}

// ===== ESTADOS =====
class Encendido extends Estado {
    constructor() { super("Encendiendo sistema..."); }

    siguiente(p) {
        let r = Math.random();

        if (r < 0.95) {
            p.setEstado(new SistemaActivo());
        } else {
            p.setEstado(new SinEnergia()); // falla al arrancar
        }
    }
}

// 🔹 Estado inicial
class EsperandoVehiculo extends Estado {
    constructor() { super("Esperando Vehículo"); }

    siguiente(p) {
        semaforo("rojo");
        p.setEstado(new Escaneando());
    }
}

// 🔹 Escaneo con contador de errores
class Escaneando extends Estado {
    constructor() { super("Escaneando Credencial"); }

    siguiente(p) {
        let r = Math.random();

        if (r < 0.75) {
            p.erroresEscaneo = 0;
            p.setEstado(new AccesoValido());
        } else {
            p.erroresEscaneo++;
            p.setEstado(new ErrorEscaneo());
        }
    }
}

class ErrorEscaneo extends Estado {
    constructor() { super("Error de Escaneo"); }

    siguiente(p) {
        sonido("sonidoError");

        if (p.erroresEscaneo >= 2) {
            p.setEstado(new LlamarTecnico());
        } else {
            p.setEstado(new EsperandoVehiculo());
        }
    }
}

// 🔹 técnico
class LlamarTecnico extends Estado {
    constructor() { super("Llamando Técnico"); }

    siguiente(p) {
        p.setEstado(new Mantenimiento());
    }
}

// 🔹 flujo normal
class AccesoValido extends Estado {
    constructor() { super("Acceso Válido"); }

    siguiente(p) {
        p.setEstado(new SubiendoPluma());
    }
}

class SubiendoPluma extends Estado {
    constructor() { super("Subiendo Pluma"); }

    siguiente(p) {
        sonido("sonidoSubir");
        semaforo("verde");

        p.setEstado(new PlumaArriba());
    }
}

class PlumaArriba extends Estado {
    constructor() { super("Pluma Arriba"); }

    siguiente(p) {
        p.setEstado(new VehiculoPasando());
    }
}

class VehiculoPasando extends Estado {
    constructor() { super("Vehículo Pasando"); }

    siguiente(p) {
        moverAuto();

        let r = Math.random();

        if (r < 0.85) {
        p.setEstado(new VehiculoPasoBajandoPluma());
        } else {
            p.setEstado(new ObstruccionDebajo());
        }
    }
}

class ObstruccionDebajo extends Estado {
    constructor() { super("Obstrucción detectada (Pluma se mantiene ARRIBA)"); }

    siguiente(p) {
        sonido("sonidoError");
        semaforo("amarillo");

        // Se queda arriba por seguridad
        p.setEstado(new PlumaArriba());
    }
}

class BajandoPluma extends Estado {
    constructor() { super("Bajando Pluma"); }

    siguiente(p) {
        semaforo("rojo");

        // 🔁 ciclo completado
        p.ciclos++;

        p.setEstado(new EsperandoVehiculo());
    }
}

class VehiculoPasoBajandoPluma extends Estado {
    constructor() { 
        super("Vehículo pasó - Bajando Pluma"); 
    }

    siguiente(p) {
        semaforo("amarillo"); // transición

        // pequeña pausa visual antes de bajar
        setTimeout(() => {
            p.setEstado(new BajandoPluma());
        }, 500);
    }
}

// FALLAS GENERALES
class ErrorPluma extends Estado {
    constructor() { super("Error en Pluma"); }

    siguiente(p) {
        sonido("sonidoError");
        p.setEstado(new Mantenimiento());
    }
}

class SinEnergia extends Estado {
    constructor() { super("Sin Energía"); }

    siguiente(p) {
        sonido("sonidoAlerta");
        p.setEstado(new Mantenimiento());
    }
}

// 🔧 FINAL
class Mantenimiento extends Estado {
    constructor() { super("Mantenimiento"); }

    siguiente(p) {
        p.setEstado(new AlertaOperador());
    }
}

class AlertaOperador extends Estado {
    constructor() { super("Alerta enviada a operador"); }

    siguiente(p) {}
}

// ===== CONTEXTO =====

class Pluma {
    constructor() {
        this.estado = new Encendido();
        this.erroresEscaneo = 0;
        this.ciclos = 0; 
    }

    setEstado(e) {
        this.estado = e;
        document.getElementById("estado").innerText = 
            e.nombre + " | Ciclos: " + this.ciclos;
    }

    avanzar() {
        let r = Math.random();

        // fallos raros
        if (r < 0.03) {
            this.setEstado(new SinEnergia());
            return;
        }

        if (r >= 0.03 && r < 0.06) {
            this.setEstado(new ErrorPluma());
            return;
        }

        this.estado.siguiente(this);
    }
}

// ===== SIMULACIÓN =====

class Simulacion {
    constructor() {
        this.pluma = new Pluma();
        this.loop = null;
    }

    iniciar() {
        this.pluma = new Pluma();

        if (this.loop) clearInterval(this.loop);

        this.loop = setInterval(() => {
            this.pluma.avanzar();

            // solo se detiene en error real
            if (this.pluma.estado instanceof AlertaOperador) {
                clearInterval(this.loop);

                document.getElementById("estado").innerText += 
                    "\n sistema detenido por fallo crítico";
            }

        }, 1200);
    }
}

const sim = new Simulacion();