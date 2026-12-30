import { FirebaseOptions, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  clearIndexedDbPersistence,
  collection,
  deleteField,
  doc,
  DocumentData,
  FieldPath,
  getDocFromServer,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  terminate,
  waitForPendingWrites,
  writeBatch,
} from 'firebase/firestore';
import { VERSION_DATOS } from '../models/datos-iniciales';
import { DatosApp } from '../models/finanzas.model';
import { calcularCambios, Lista, LISTAS } from '../utils/cambios';

export interface EstadoNube {
  datos: DatosApp;
  /** Hay cambios que aún no llegan a la nube. */
  porSubir: boolean;
  /** Falso si viene solo de la copia del dispositivo, que puede estar incompleta o atrasada. */
  alDia: boolean;
}

const VACIO: DatosApp = {
  version: VERSION_DATOS,
  cuentas: [],
  categorias: [],
  movimientos: [],
  reglas: [],
  metas: [],
};

/**
 * Datos de una persona en Firestore: usuarios/{uid}/datos/general y un documento por mes con sus
 * movimientos. Agruparlos por mes gasta muchas menos lecturas que un documento por movimiento.
 * Firestore guarda una copia en el dispositivo: por eso funciona sin conexión.
 *
 * Se carga solo cuando hace falta, para que el modo invitado abra igual de rápido.
 */
export class Nube {
  private readonly app;
  private readonly auth;
  private readonly db;
  /** Orden de creación de cada elemento, porque Firestore no lo conserva. */
  private readonly orden = new Map<string, number>();
  private ultimoOrden = 0;
  private dejarDeEscuchar = () => {};

  constructor(config: FirebaseOptions) {
    this.app = initializeApp(config);
    this.auth = getAuth(this.app);
    this.db = initializeFirestore(this.app, {
      ignoreUndefinedProperties: true,
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });
  }

  /** Quien dejó su sesión abierta. Funciona sin conexión. */
  async usuarioActual(): Promise<User | null> {
    await this.auth.authStateReady();
    return this.auth.currentUser;
  }

  async entrar(): Promise<User> {
    const google = new GoogleAuthProvider();
    google.setCustomParameters({ prompt: 'select_account' });
    return (await signInWithPopup(this.auth, google)).user;
  }

  /** Avisa si la sesión se cierra desde otra pestaña o desde la cuenta de Google. */
  alCerrarse(avisar: () => void): void {
    onAuthStateChanged(this.auth, (usuario) => !usuario && avisar());
  }

  /** Pregunta al servidor, no a la copia local. */
  async tieneDatos(uid: string): Promise<boolean> {
    return (await getDocFromServer(this.documento(uid, 'general'))).exists();
  }

  /** Primera subida: entra todo o no entra nada. Termina cuando el servidor confirma. */
  subirTodo(uid: string, datos: DatosApp): Promise<void> {
    return this.escribir(uid, VACIO, datos);
  }

  /** La promesa solo se cumple al llegar al servidor; en el dispositivo se guarda al instante. */
  escribir(uid: string, antes: DatosApp, despues: DatosApp): Promise<void> {
    const documentos = new Map<string, { datos: DocumentData; campos: (string | FieldPath)[] }>();
    const abrir = (nombre: string) => {
      const d = documentos.get(nombre) ?? { datos: {}, campos: [] };
      documentos.set(nombre, d);
      return d;
    };
    for (const { documento, lista, id, valor } of calcularCambios(antes, despues)) {
      const { datos, campos } = abrir(documento);
      (datos[lista] ??= {})[id] = valor
        ? { ...valor, orden: this.ordenDe(lista, id) }
        : deleteField();
      campos.push(new FieldPath(lista, id));
    }
    if (documentos.size === 0) return Promise.resolve();
    const general = abrir('general');
    general.datos['version'] = despues.version;
    general.campos.push('version');

    const lote = writeBatch(this.db);
    for (const [nombre, { datos, campos }] of documentos) {
      // mergeFields reemplaza cada elemento completo y no toca los demás.
      lote.set(this.documento(uid, nombre), datos, { mergeFields: campos });
    }
    return lote.commit();
  }

  /** Recibe los datos ahora y cada vez que cambien, aquí o en otro dispositivo. */
  escuchar(uid: string, recibir: (e: EstadoNube) => void, fallar: (e: Error) => void): void {
    this.dejarDeEscuchar = onSnapshot(
      collection(this.db, 'usuarios', uid, 'datos'),
      { includeMetadataChanges: true },
      (foto) => {
        const listas: Record<Lista, { id: string }[]> = {
          cuentas: [],
          categorias: [],
          movimientos: [],
          reglas: [],
          metas: [],
        };
        let version = VERSION_DATOS;
        foto.forEach((d) => {
          const datos = d.data();
          if (d.id === 'general') version = datos['version'];
          for (const lista of LISTAS) {
            for (const { orden, ...valor } of Object.values<any>(datos[lista] ?? {})) {
              this.recordar(`${lista}/${valor.id}`, orden);
              listas[lista].push(valor);
            }
          }
        });
        for (const lista of LISTAS) {
          const posicion = (x: { id: string }) => this.orden.get(`${lista}/${x.id}`) ?? 0;
          listas[lista].sort((a, b) => posicion(a) - posicion(b));
        }
        recibir({
          datos: { version, ...listas } as unknown as DatosApp,
          porSubir: foto.metadata.hasPendingWrites,
          alDia: !foto.metadata.fromCache,
        });
      },
      fallar,
    );
  }

  /** Falso si no se pudo subir todo dentro del plazo. */
  terminarDeSubir(milisegundos: number): Promise<boolean> {
    return Promise.race([
      waitForPendingWrites(this.db).then(() => true),
      new Promise<boolean>((listo) => setTimeout(() => listo(false), milisegundos)),
    ]);
  }

  /** Cierra la sesión y borra la copia de este dispositivo. Los datos siguen en la nube. */
  async salir(): Promise<void> {
    this.dejarDeEscuchar();
    await signOut(this.auth);
    await terminate(this.db);
    await clearIndexedDbPersistence(this.db);
  }

  private documento(uid: string, nombre: string) {
    return doc(this.db, 'usuarios', uid, 'datos', nombre);
  }

  private ordenDe(lista: Lista, id: string): number {
    const clave = `${lista}/${id}`;
    return (
      this.orden.get(clave) ?? this.recordar(clave, Math.max(Date.now(), this.ultimoOrden + 1))
    );
  }

  private recordar(clave: string, orden: number): number {
    this.orden.set(clave, orden);
    this.ultimoOrden = Math.max(this.ultimoOrden, orden);
    return orden;
  }
}
