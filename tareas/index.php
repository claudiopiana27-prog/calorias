<?php
session_start();
require_once "tareas.php";

if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

$errores = array();

if (isset($_POST["titulo"]) and isset($_POST["prioridad"])) {
    $tokenValido = isset($_POST['csrf_token'])
        && is_string($_POST['csrf_token'])
        && hash_equals($_SESSION['csrf_token'], $_POST['csrf_token']);

    if (!$tokenValido) {
        $errores[] = "csrf";
    } else {
        $titulo = trim($_POST["titulo"]);
        $prioridad = intval($_POST["prioridad"]);

        if (strlen($titulo) == 0 || strlen($titulo) > 255) {
            $errores[] = "titulo";
        }
        if (!in_array($prioridad, array(1, 2, 3), true)) {
            $errores[] = "prioridad";
        }

        if (count($errores) == 0) {
            try {
                $accion = new TareasAcciones($titulo, $prioridad);
                $id = $accion->alta();
                header("location:index.php?op=OK&id=" . (int) $id);
                exit();
            } catch (Exception $e) {
                $errores[] = "db";
            }
        }
    }
}

$lista = array();
try {
    $tareas = new TareasAcciones();
    $lista = $tareas->listar();
} catch (Exception $e) {
    $errores[] = "db";
}
?>
<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tareas</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-sRIl4kxILFvY47J16cr9ZwB07vP4J8+LH7qKQnuqkuIAvNWLzeN8tE5YBujZqJLB" crossorigin="anonymous">
  </head>
  <body class="bg-secondary">
    <div class="container">
        <div class="row">
            <div class="col-md-6 offset-md-3">
                <h1>Mis tareas</h1>
                <?php if (count($errores) > 0) { ?>
                    <div class="alert alert-danger" role="alert">No se pudo guardar. Revisa los datos e inténtalo de nuevo.</div>
                <?php } ?>
                <div class="card mb-3">
                    <div class="card-body">
                    <form method="post">
                        <input type="hidden" name="csrf_token" value="<?php echo htmlspecialchars($_SESSION['csrf_token'], ENT_QUOTES, 'UTF-8'); ?>">
                        <div class="mb-3">
                            <label for="titulo" class="form-label">Titulo:</label>
                            <input type="text" class="form-control" id="titulo" name="titulo">
                        </div>
                        <div class="mb-3">
                            <label for="prioridad" class="form-label">Prioridad:</label>
                            <select class="form-select" id="prioridad" name="prioridad">
                                <option value="1">Alta</option>
                                <option value="2" selected>Normal</option>
                                <option value="3">Baja</option>
                            </select>
                        </div>
                        <button type="submit" class="btn btn-primary">Guardar</button>
                    </form>
                    </div>
                </div>
            </div>
        </div>
        <div class="row">
            <div class="col-md-6 offset-md-3">
                <ul class="list-group">
                    <?php foreach($lista as $l){ ?>
                        <li class="list-group-item"><?php echo htmlspecialchars($l->get_titulo(), ENT_QUOTES, 'UTF-8'); ?></li>
                    <?php } ?>
                </ul>
            </div>
        </div>
    </div>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js" integrity="sha384-FKyoEForCGlyvwx9Hj09JcYn3nv7wiPVlz7YYwJrWVcXK/BmnVDxM+D2scQbITxI" crossorigin="anonymous"></script>
  </body>
</html>
