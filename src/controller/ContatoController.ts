import Contato from "../model/Contato.js";
import type { Request, Response } from "express";
class ContatoController extends Contato {

    static async todos(req: Request, res: Response): Promise<Response> {
        try {
            const listarContatos: Array<Contato> = await Contato.listarContatos() ?? [];
             return res.status(200).json(listarContatos);
            
        } catch (error) {
             console.error(`Erro ao consultar modelo. ${error}`);
             return res.status(500).json({ mensagem: "Não foi possivel acessar a lista de contatos." });
            
        }
    }
   
    static async contato(req: Request, res: Response): Promise<Response> {
        try {
                const idContato: number = parseInt(req.params.idContato as string);
                const respostaModel = await Contato.buscarContato(idContato);
                return res.status(200).json(respostaModel);
        } catch (error) {
            console.error(`Erro no modelo. ${error}`);
            return res.status(500).json({ mensagem: "Não foi possivel obter informações do contato." });

}
    }

    static async deletar(req: Request, res: Response): Promise<Response> {
        try {
            const idContato: number = parseInt(req.params.idContato as string);

            if (isNaN(idContato) || idContato <= 0) {
                return res.status(400).json({ mensagem: "ID inválido." });
            }

            const resultado = await Contato.removerContato(idContato);

            if (!resultado) {
                return res.status(404).json({ mensagem: "Contato não encontrado." });
            }

            return res.status(200).json({ mensagem: "Contato removido com sucesso." });
        } catch (error) {
            console.error(`Erro ao deletar contato. ${error}`);
            return res.status(500).json({ mensagem: "Erro ao remover contato." });
        }
    }

}
export default ContatoController;