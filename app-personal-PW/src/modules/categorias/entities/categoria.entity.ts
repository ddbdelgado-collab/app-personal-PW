import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Productos } from "../../productos/entities/producto.entity";

@Entity()
export class Categorias {
    @PrimaryGeneratedColumn()
    id_categoria!: number

    @Column()
    nombre!: string

    @Column({ type: 'text', nullable: true })
    descripcion?: string

    @OneToMany(() => Productos, (prod) => prod.categoria)
    productos!: Productos[]
}
