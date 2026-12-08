<?php
class Tareas{
    protected $tarea_id="";
    protected $titulo="";
    protected $prioridad="";
    protected $fecha="";
    protected $estado="";

    public function __construct($titulo="",$prioridad="",$estado=""){
        $this->titulo=$titulo;
        $this->prioridad=$prioridad;
        $this->estado=$estado;
    }
    public function set_tarea_id($valor=""){
        $this->tarea_id=$valor;
    }
    public function get_tarea_id(){
        return $this->tarea_id;
    }
    public function set_titulo($valor=""){
        $this->titulo=$valor;
    }
    public function get_titulo(){
        return $this->titulo;
    }
    public function set_prioridad($valor=""){
        $this->prioridad=$valor;
    }
    public function get_prioridad(){
        return $this->prioridad;
    }
    public function set_fecha($fecha= ""){
        $this->fecha=$fecha;
    }
    public function get_fecha(){
        return $this->fecha;
    }
    public function set_estado($estado= ""){
        $this->estado=$estado;
    }
    public function get_estado(){
        return $this->estado;
    }
}

class TareasAcciones extends Tareas {
    private $link=null;

    public function __construct($titulo="",$prioridad="",$estado=""){
        parent::__construct($titulo,$prioridad,$estado);

        // Credenciales configurables: por defecto mantiene el comportamiento anterior.
        $host = getenv('CALORITRACK_DB_HOST') ?: 'localhost';
        $user = getenv('CALORITRACK_DB_USER') ?: 'root';
        $pass = getenv('CALORITRACK_DB_PASS') ?: '';
        $db   = getenv('CALORITRACK_DB_NAME') ?: 'base';

        $this->link = mysqli_connect($host, $user, $pass, $db);
        if (!$this->link) {
            throw new Exception('No se pudo conectar a la base de datos.');
        }
        mysqli_set_charset($this->link, 'utf8mb4');
    }

    public function alta(){
        $sql = "INSERT INTO tareas(titulo,prioridad) VALUES(?, ?)";
        $stmt = mysqli_prepare($this->link, $sql);
        if (!$stmt) {
            throw new Exception('No se pudo preparar la inserción.');
        }
        $titulo = $this->get_titulo();
        $prioridad = (int) $this->get_prioridad();
        mysqli_stmt_bind_param($stmt, "si", $titulo, $prioridad);
        mysqli_stmt_execute($stmt);
        $id = mysqli_insert_id($this->link);
        mysqli_stmt_close($stmt);
        return $id;
    }

    public function listar(){
        $resultado = mysqli_query($this->link, "SELECT * FROM tareas ORDER BY tarea_id DESC");
        if (!$resultado) {
            return array();
        }
        $lista=array();
        while($fila=mysqli_fetch_array($resultado)){
            $temp=new Tareas();
            $temp->set_tarea_id($fila["tarea_id"]);
            $temp->set_titulo( $fila["titulo"]);
            $temp->set_estado( $fila["estado"]);
            $temp->set_fecha( $fila["fecha"]);
            $temp->set_prioridad( $fila["prioridad"]);
            $lista[]=$temp;
        }
        mysqli_free_result($resultado);
        return $lista;
    }

    public function borrar($tarea_id){
        $stmt = mysqli_prepare($this->link, "DELETE FROM tareas WHERE tarea_id = ?");
        if (!$stmt) {
            return 0;
        }
        $id = (int) $tarea_id;
        mysqli_stmt_bind_param($stmt, "i", $id);
        mysqli_stmt_execute($stmt);
        $afectadas = mysqli_affected_rows($this->link);
        mysqli_stmt_close($stmt);
        return $afectadas;
    }

    public function __destruct(){
        if ($this->link) {
            mysqli_close($this->link);
        }
    }
}
