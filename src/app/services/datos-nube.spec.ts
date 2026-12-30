import { TestBed } from '@angular/core/testing';
import { crearDatosIniciales } from '../models/datos-iniciales';
import { DatosApp } from '../models/finanzas.model';
import { DatosService } from './datos.service';
import { StorageService } from './storage.service';

describe('DatosService con sesión', () => {
  const guardar = vi.fn();
  const storage = { leer: async () => null, guardar: vi.fn() };
  let servicio: DatosService;
  const meta = { id: 'm', nombre: 'Meta', objetivo: 100, cuentaId: 'c' };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [{ provide: StorageService, useValue: storage }],
    });
    servicio = TestBed.inject(DatosService);
  });

  it('guarda en la nube y no en el dispositivo', async () => {
    const recibidos: DatosApp = crearDatosIniciales();
    servicio.recibir(recibidos, guardar);
    await servicio.guardarMeta(meta);
    expect(guardar).toHaveBeenCalledWith(recibidos, { ...recibidos, metas: [meta] });
    expect(storage.guardar).not.toHaveBeenCalled();
  });

  it('no escribe sobre datos de una versión más nueva de la app', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    servicio.recibir({ ...crearDatosIniciales(), version: 99 }, guardar);
    expect(servicio.errorCarga()).toBe(true);
    await expect(servicio.guardarMeta(meta)).rejects.toThrow();
    expect(guardar).not.toHaveBeenCalled();
  });
});
