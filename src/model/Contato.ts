import {DatabaseModel} from "./DatabaseModel.js";
import type {ContatoDTO} from "../interface/ContatoDTO.js";

const database = new DatabaseModel().pool;
class Contato {
    private idContato: number = 0;
    private nome: string;
    private telefone: string;
    private email: string;
    private endereco: string;
    private aniversario: Date;
    private situacao: boolean = true;

    constructor(
        _nome: string,
        _telefone?: string,
        _email?: string,
        _endereco?: string,
        _aniversario?: Date
    ) {
        this.nome = _nome;
        this.telefone = _telefone || '';
        this.email = _email || '';
        this.endereco = _endereco || '';
        this.aniversario = _aniversario || new Date('1900-01-01');
    }

    // Getters e Setters
    public getIdContato(): number {
        return this.idContato;
    }
    public setIdContato(id: number): void {
        this.idContato = id;
    }

    public getNome(): string {
        return this.nome;
    }
    public setNome(nome: string): void {
        this.nome = nome;
    }

    public getTelefone(): string {
        return this.telefone;
    }
    public setTelefone(telefone: string): void {
        this.telefone = telefone;
    }

    public getEmail(): string {
        return this.email;
    }
    public setEmail(email: string): void {
        this.email = email;
    }

    public getEndereco(): string {
        return this.endereco;
    }
    public setEndereco(endereco: string): void {
        this.endereco = endereco;
    }

    public getAniversario(): Date {
        return this.aniversario;
    }
    public setAniversario(aniversario: Date): void {
        this.aniversario = aniversario;
    }

    public getSituacao(): boolean {
        return this.situacao;
    }
    public setSituacao(situacao: boolean): void {
        this.situacao = situacao;
    }

    static async listarContatos(): Promise<Array<Contato> | null> {
        try {
            let listaDeContatos: Array<Contato> = [];
            const querySelectContatos = `SELECT * FROM contatos WHERE situacao = TRUE;`;
            const respostaBD = await database.query(querySelectContatos);

            respostaBD.rows.forEach((contatoBD) => {
                const novoContato: Contato = new Contato(
                    contatoBD.nome,
                    contatoBD.email,
                    contatoBD.endereco,
                    contatoBD.aniversario,
                )

                novoContato.setIdContato(contatoBD.idContato);
                novoContato.setSituacao(contatoBD.situacao);

                listaDeContatos.push(novoContato);

            });

            return listaDeContatos;
        } catch (error) {
            console.log(`Erro na consulta com o banco de dados. ${error}`);
            return null;
        }

    }

    static async buscarContato(idContato: number): Promise<Contato | null> {
        try {
            const query = `SELECT * FROM contatos WHERE idcontato = $1 AND situacao = TRUE;`;
            const respostaBD = await database.query(query, [idContato]);

            if (!respostaBD.rows || respostaBD.rows.length === 0) {
                return null;
            }

            const contatoBD = respostaBD.rows[0];
            const contato: Contato = new Contato(
                contatoBD.nome,
                contatoBD.telefone,
                contatoBD.email,
                contatoBD.endereco,
                contatoBD.aniversario
            );

            contato.setIdContato(contatoBD.idContato || contatoBD.idcontato || 0);
            contato.setSituacao(contatoBD.situacao);

            return contato;
        } catch (error) {
            console.log(`Erro ao buscar contato por id. ${error}`);
            return null;
        }
    }

    static async cadastrarContato(contatoDTO: ContatoDTO): Promise<Contato | null> {
        try {
            const query = `INSERT INTO contatos (nome, telefone, email, endereco, aniversario, situacao) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *;`;
            const values = [
                contatoDTO.nome,
                contatoDTO.telefone || '',
                contatoDTO.email || '',
                contatoDTO.endereco || '',
                contatoDTO.aniversario || new Date('1900-01-01'),
                contatoDTO.situacao !== undefined ? contatoDTO.situacao : true
            ];

            const respostaBD = await database.query(query, values);

            if (!respostaBD.rows || respostaBD.rows.length === 0) {
                return null;
            }

            const contatoBD = respostaBD.rows[0];
            const contato: Contato = new Contato(
                contatoBD.nome,
                contatoBD.telefone,
                contatoBD.email,
                contatoBD.endereco,
                contatoBD.aniversario
            );

            contato.setIdContato(contatoBD.idContato || contatoBD.idcontato || 0);
            contato.setSituacao(contatoBD.situacao !== undefined ? contatoBD.situacao : true);

            return contato;
        } catch (error) {
            console.log(`Erro ao cadastrar contato. ${error}`);
            return null;
        }
    }

    static async removerContato(idContato: number): Promise<boolean> {
        try {
            const query = `UPDATE contatos SET situacao = FALSE WHERE idcontato = $1;`;
            const respostaBD = await database.query(query, [idContato]);

            if (respostaBD.rowCount === 0) {
                return false;
            }

            return true;
        } catch (error) {
            console.log(`Erro ao remover contato. ${error}`);
            return false;
        }
    }
}
export default Contato;