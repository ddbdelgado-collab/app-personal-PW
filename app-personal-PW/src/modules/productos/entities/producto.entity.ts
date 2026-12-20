import { Column, Entity, PrimaryGeneratedColumn, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { Categorias } from "../../categorias/entities/categoria.entity";
import { DetallesOrden } from "../../detalles_ordenes/entities/detalles_orden.entity";

@Entity()
export class Productos {
    @PrimaryGeneratedColumn()
    id_producto!: number

    @Column()
    nombre!: string

    @Column({ type: 'text' })
    descripcion!: string

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    precio!: number

    @Column({ type: 'int', default: 0 })
    stock!: number

    @Column({ nullable: true })
    imagen_url?: string

    @Column()
    id_categoria!: number;
    
    @ManyToOne(() => Categorias, (cat) => cat.productos)
    @JoinColumn({ name: 'id_categoria' })
    categoria!: Categorias

    @OneToMany(() => DetallesOrden, (dp) => dp.producto)
    public detallesOrden!: DetallesOrden[];
}
