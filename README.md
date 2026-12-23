# Tarjeta musical de cumpleaños

Tarjeta interactiva en español: escucha una melodía de nueve notas y repítela
con el piano o con las teclas **A–L**. Si te equivocas, la secuencia vuelve a
empezar; al completarla aparece el mensaje de cumpleaños.

Los sonidos se sintetizan con la Web Audio API, sin archivos de audio ni
dependencias de pago. La secuencia se puede cambiar en `data/melody.json`.

## Ejecutar

Necesitas Python 3 para servir los archivos estáticos:

```sh
npm start
```

Abre <http://localhost:8000>.
